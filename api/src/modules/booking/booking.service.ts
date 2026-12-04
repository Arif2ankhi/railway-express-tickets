import type { AuthUser } from "../identity/auth.middleware.ts";
import { trainCollection } from "../train/train.model.ts";
import { bookingCollection, type Booking } from "./booking.model.ts";
import type { CreateBookingInput } from "./booking.validation.ts";
import { ObjectId } from "mongodb";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; status: 404 | 409; code: string; message: string };

const createBooking = async (
  input: CreateBookingInput,
  actor: AuthUser,
): Promise<CreateBookingResult> => {
  const train = await trainCollection.findOne({ _id: new ObjectId(input.trainId) });

  if (!train) {
    return { ok: false, status: 404, code: "NOT_FOUND", message: "Train not found." };
  }

  const remainingSeats = train.capacity - train.confirmedCount;
  if (input.quantity > remainingSeats) {
    return {
      ok: false,
      status: 409,
      code: "NOT_ENOUGH_SEATS",
      message: `Only ${remainingSeats} seat(s) left on this train.`,
    };
  }

  const now = new Date().toISOString();

  const booking: Booking = {
    userId: actor.id,
    trainId: train._id,
    providerTransactionId: `txn_${crypto.randomUUID()}`,
    // Unpaid until a verified payment succeeds.
    status: "PENDING_PAYMENT",
    quantity: input.quantity,
    tickets: input.passengerNames.map((passengerName) => ({ passengerName })),
    totalPaid: null,
    bookingReference: null,
    paymentSucceededAt: null,
    confirmedAt: null,
    refundNotice: null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await bookingCollection.insertOne(booking);
  return { ok: true, booking: { ...booking, _id: result.insertedId } };
};

export default {
  createBooking,
};
