import { ObjectId } from "mongodb";
import {
  paymentsCollection,
  type Payment,
  type PaymentProvider,
  type PaymentStatus,
} from "./payment.model.ts";

const loadAllPayments = async () => {
    const cursor = paymentsCollection.find();
    const result = await cursor.toArray();
    return result;

}

export interface PaymentView {
    provider: PaymentProvider;
    providerTransactionId: string;
    providerValidationId: string | null;
    status: PaymentStatus;
    amount: { amountMinor: number; currency: "BDT" };
    receivedAt: string;
}

const toPaymentView = (payment: Payment): PaymentView => ({
    provider: payment.provider,
    providerTransactionId: payment.providerTransactionId,
    providerValidationId: payment.providerValidationId ?? null,
    status: payment.status,
    amount: {
        amountMinor: payment.amount.amountMinor.toNumber(),
        currency: payment.amount.currency,
    },
    receivedAt: payment.receivedAt.toISOString(),
});

const loadLatestPayment = async (): Promise<PaymentView | null> => {
    const payment = await paymentsCollection.findOne({}, { sort: { receivedAt: -1 } });
    return payment ? toPaymentView(payment) : null;
};

const loadPaymentForBooking = async (bookingId: string): Promise<PaymentView | null> => {
    if (!ObjectId.isValid(bookingId)) return null;
    const payment = await paymentsCollection.findOne({ bookingId: new ObjectId(bookingId) });
    return payment ? toPaymentView(payment) : null;
};

export default {
    loadAllPayments,
    loadLatestPayment,
    loadPaymentForBooking,
};
