import type { AuthUser } from "../identity/auth.middleware.ts";
import { trainCollection, type Train } from "../train/train.model.ts";
import { bookingCollection, type Booking } from "./booking.model.ts";
import type { CreateBookingInput } from "./booking.validation.ts";
import { ObjectId } from "mongodb";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; status: 404 | 409; code: string; message: string };

export type LoadBookingResult =
  | { ok: true; booking: Booking; train: Train | null }
  | { ok: false; status: 404; code: string; message: string };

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

const loadBookingsForTrain = async (trainId: string): Promise<Booking[]> => {
  const cursor = bookingCollection
    .find({ trainId: new ObjectId(trainId) })
    .sort({ createdAt: -1 });
  return cursor.toArray();
};

const loadBookingForUser = async (
  bookingId: string,
  actor: AuthUser,
): Promise<LoadBookingResult> => {
  if (!ObjectId.isValid(bookingId)) {
    return { ok: false, status: 404, code: "NOT_FOUND", message: "Booking not found." };
  }

  const booking = await bookingCollection.findOne({ _id: new ObjectId(bookingId) });
  if (!booking) {
    return { ok: false, status: 404, code: "NOT_FOUND", message: "Booking not found." };
  }

  // Passengers can only read their own bookings; staff can read all.
  if (actor.role === "passenger" && booking.userId !== actor.id) {
    return { ok: false, status: 404, code: "NOT_FOUND", message: "Booking not found." };
  }

  const train = await trainCollection.findOne({ _id: booking.trainId });
  return { ok: true, booking, train };
};

export default {
  createBooking,
  loadBookingsForTrain,
  loadBookingForUser,
};
