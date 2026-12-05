import { Router } from "express";
import { ObjectId } from "mongodb";
import paymentController from "./payment.controller.ts";
import SSLCommerzPayment from 'sslcommerz-lts';
import 'dotenv/config';
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";


export const paymentRouter = Router();

paymentRouter.get('/', paymentController.getAllPayments)


const getSSLCz = () => {
    const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        process.env.SSLCOMMERZ_STORE_IS_LIVE=== 'true');

        return sslcz;

}


paymentRouter.post('/init', async (req, res) =>{
     const { bookingId } = req.body ?? {};

     if (typeof bookingId !== 'string' || !ObjectId.isValid(bookingId)) {
         return res.status(400).json({
             error: { code: 'VALIDATION_ERROR', message: 'bookingId must be a valid id.' },
         });
     }

     const booking = await bookingCollection.findOne({ _id: new ObjectId(bookingId) });
     if (!booking) {
         return res.status(404).json({
             error: { code: 'NOT_FOUND', message: 'Booking not found.' },
         });
     }

     const train = await trainCollection.findOne({ _id: booking.trainId });
     if (!train) {
         return res.status(404).json({
             error: { code: 'NOT_FOUND', message: 'Train not found.' },
         });
     }

     // Fares are stored in minor units; SSLCommerz expects major units (BDT).
     const totalAmount = (train.fare.amountMinor * booking.quantity) / 100;
     const tranId = `txn_${crypto.randomUUID()}`;

     console.log('payment init:', { bookingId, totalAmount, tranId });

     const data = {
        total_amount: totalAmount,
        currency: 'BDT',
        tran_id: tranId, // unique per init call
        success_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/success`,
        fail_url:  `${process.env.SERVER_HOST_URL}/api/v1/payments/failure`,
        cancel_url: 'http://localhost:3000/api/payments/result?outcome=cancel',
        ipn_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/ipn`,
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
        value_a: bookingId, // echoed back on the gateway result
    };

    // const sslcz = new SSLCommerzPayment(
    //     process.env.SSLCOMMERZ_STORE_ID,
    //     process.env.SSLCOMMERZ_STORE_PASS,
    //     process.env.SSLCOMMERZ_STORE_IS_LIVE=== 'true')

        getSSLCz().init(data).then(apiResponse => {
        // Redirect the user to payment gateway
        let GatewayPageURL = apiResponse.GatewayPageURL
        res.send({
            success:true,
             url: GatewayPageURL, 
             
            })
        console.log('Redirecting to: ', GatewayPageURL)
    });
})

const confirmBooking = async (body: Record<string, unknown>): Promise<boolean> => {
    const bookingId = body.value_a ?? body.bookingId;
    if (typeof bookingId !== 'string' || !ObjectId.isValid(bookingId)) {
        return false;
    }

    // Gateway callbacks must be validated with SSLCommerz; server-to-server calls pass bookingId only.
    if (body.value_a !== undefined) {
        const valId = body.val_id;
        if (typeof valId !== 'string') {
            return false;
        }

        const validation = await getSSLCz().validate({ val_id: valId });
        console.log('after validation', validation);
        if (validation?.status !== 'VALID' && validation?.status !== 'VALIDATED') {
            return false;
        }
    }

    const booking = await bookingCollection.findOne({
        _id: new ObjectId(bookingId),
        status: 'PENDING_PAYMENT',
    });
    const train = booking ? await trainCollection.findOne({ _id: booking.trainId }) : null;

    if (!booking || !train) {
        return false;
    }

    const now = new Date().toISOString();
    const amountMinor = train.fare.amountMinor * booking.quantity;
    const bookingReference = `RE${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;

    const result = await bookingCollection.updateOne(
        { _id: booking._id, status: 'PENDING_PAYMENT' },
        {
            $set: {
                status: 'CONFIRMED',
                totalPaid: { amountMinor, currency: 'BDT' },
                bookingReference,
                paymentSucceededAt: now,
                confirmedAt: now,
                updatedAt: now,
            },
        },
    );

    return result.matchedCount > 0;
};

// Called by the gateway on return; confirms the booking then returns to the client.
paymentRouter.post('/success', async (req, res) => {
    const clientUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000';
    const confirmed = await confirmBooking(req.body ?? {});
    return res.redirect(303, `${clientUrl}/payment/${confirmed ? 'success' : 'failure'}`);
});

// IPN: same verified, idempotent processing; acknowledge with 200 so the provider stops retrying.
paymentRouter.post('/ipn', async (req, res) => {
    const confirmed = await confirmBooking(req.body ?? {});
    return res.json({ received: true, confirmed });
});

paymentRouter.post('/failure', (_req, res) => {
    const clientUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000';
    return res.redirect(303, `${clientUrl}/payment/failure`);
});
