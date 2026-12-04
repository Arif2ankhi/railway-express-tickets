import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED";

export interface BookingTicket {
  passengerName: string;
}

export interface Booking {
  _id?: ObjectId;
  userId: string;
  trainId: ObjectId;
  providerTransactionId: string;
  status: BookingStatus;
  quantity: number;
  tickets: BookingTicket[];
  totalPaid: { amountMinor: number; currency: "BDT" } | null;
  bookingReference: string | null;
  paymentSucceededAt: string | null;
  confirmedAt: string | null;
  refundNotice: { code: "REFUND_48H"; shownAt: string } | null;
  createdAt: string;
  updatedAt: string;
}

export const bookingCollection = db.collection<Booking>("bookings");
