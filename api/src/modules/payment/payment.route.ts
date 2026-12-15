import { Router } from "express";
import { ObjectId } from "mongodb";
import paymentController from "./payment.controller.ts";
// @ts-ignore -- sslcommerz-lts ships no types; ambient .d.ts isn't picked up in Vercel build
import SSLCommerzPayment from 'sslcommerz-lts';
import 'dotenv/config';
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";


export const paymentRouter = Router();

// Full payment history is admin-only. Operators get the latest payment through
// the assistant tool instead.
paymentRouter.get('/', requireAuth, requireRole('admin'), paymentController.getAllPayments)


const getSSLCz = () => {
    const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        process.env.SSLCOMMERZ_STORE_IS_LIVE=== 'true');

        return sslcz;

}


paymentRouter.post('/init', requireAuth, async (req, res) =>{
     const { bookingId } = req.body ?? {};

     if (typeof bookingId !== 'string' || !ObjectId.isValid(bookingId)) {
         return res.status(400).json({
             error: { code: 'VALIDATION_ERROR', message: 'bookingId must be a valid id.' },
         });
     }

     const booking = await bookingCollection.findOne({ _id: new ObjectId(bookingId) });
     // Passengers can only pay for their own bookings; staff may start any.
     if (!booking || (req.user?.role === 'passenger' && booking.userId !== req.user.id)) {
         return res.status(404).json({
             error: { code: 'NOT_FOUND', message: 'Booking not found.' },
         });
     }

     if (booking.status !== 'PENDING_PAYMENT') {
         return res.status(409).json({
             error: { code: 'BOOKING_NOT_PAYABLE', message: 'This booking is not awaiting payment.' },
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
     const clientUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000';

     // Bind the gateway transaction to this booking so the callback can be verified.
     await bookingCollection.updateOne(
         { _id: booking._id, status: 'PENDING_PAYMENT' },
         { $set: { providerTransactionId: tranId, updatedAt: new Date().toISOString() } },
     );

     console.log('payment init:', { bookingId, totalAmount, tranId });

     const data = {
        total_amount: totalAmount,
        currency: 'BDT',
        tran_id: tranId, // unique per init call
        success_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/success`,
        fail_url:  `${process.env.SERVER_HOST_URL}/api/v1/payments/failure`,
        cancel_url: `${clientUrl}/api/payments/result?outcome=cancel`,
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

        // @ts-ignore -- apiResponse is untyped because sslcommerz-lts has no bundled types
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
    const bookingId = body.value_a;
    const valId = body.val_id;
    const tranId = body.tran_id;

    // Only gateway callbacks carrying a real, validated transaction are accepted.
    if (
        typeof bookingId !== 'string' ||
        !ObjectId.isValid(bookingId) ||
        typeof valId !== 'string' ||
        typeof tranId !== 'string'
    ) {
        return false;
    }

    const booking = await bookingCollection.findOne({
        _id: new ObjectId(bookingId),
        status: 'PENDING_PAYMENT',
    });
    if (!booking) {
        return false;
    }

    const validation = await getSSLCz().validate({ val_id: valId });
    if (validation?.status !== 'VALID' && validation?.status !== 'VALIDATED') {
        return false;
    }

    const train = await trainCollection.findOne({ _id: booking.trainId });
    if (!train) {
        return false;
    }

    const now = new Date().toISOString();
    const amountMinor = train.fare.amountMinor * booking.quantity;
    const paidAmount = Number(validation.amount);
    const currency = String(validation.currency ?? '').toUpperCase();

    // Pin the gateway result to this exact booking, transaction, and amount.
    if (
        validation.tran_id !== tranId ||
        tranId !== booking.providerTransactionId ||
        (validation.value_a !== undefined && validation.value_a !== bookingId) ||
        !Number.isFinite(paidAmount) ||
        Math.round(paidAmount * 100) !== amountMinor ||
        (currency !== '' && currency !== 'BDT')
    ) {
        return false;
    }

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
