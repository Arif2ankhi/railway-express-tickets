import type { AuthUser } from "../identity/auth.middleware.ts";
import trainService from "../train/train.service.ts";
import { trainCollection, type Train } from "../train/train.model.ts";
import { bookingCollection, type Booking } from "./booking.model.ts";
import type { CreateBookingInput } from "./booking.validation.ts";
import { ObjectId, type Filter } from "mongodb";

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

const loadBookingsForTrain = async (
  trainId: string,
  actor: AuthUser,
): Promise<Booking[]> => {
  const train = await trainCollection.findOne({ _id: new ObjectId(trainId) });
  // Operators only see bookings for trains they created; admins see all.
  if (!train || !trainService.canManageTrain(train, actor)) return [];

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

  const train = await trainCollection.findOne({ _id: booking.trainId });

  // Passengers only read their own bookings; operators only their own trains.
  const forbidden =
    (actor.role === "passenger" && booking.userId !== actor.id) ||
    (actor.role === "operator" && (!train || !trainService.canManageTrain(train, actor)));

  if (forbidden) {
    return { ok: false, status: 404, code: "NOT_FOUND", message: "Booking not found." };
  }

  return { ok: true, booking, train };
};

export interface BookingView {
  id: string;
  bookingReference: string | null;
  status: Booking["status"];
  quantity: number;
  passengers: string[];
  totalPaid: { amountMinor: number; currency: "BDT" } | null;
  bookingTransactionId: string;
  confirmedAt: string | null;
  createdAt: string;
  train: {
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
  } | null;
}

const toBookingView = (booking: Booking, train: Train | null): BookingView => ({
  id: booking._id?.toHexString() ?? "",
  bookingReference: booking.bookingReference,
  status: booking.status,
  quantity: booking.quantity,
  passengers: booking.tickets.map((ticket) => ticket.passengerName),
  totalPaid: booking.totalPaid,
  bookingTransactionId: booking.providerTransactionId,
  confirmedAt: booking.confirmedAt,
  createdAt: booking.createdAt,
  train: train
    ? {
        name: train.name,
        number: train.number,
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
      }
    : null,
});

// Staff list: admins see every booking, operators only their own trains.
const STAFF_PAGE_SIZE = 10;

export interface StaffBookingPage {
  bookings: BookingView[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

const paginateAllBookingsForStaff = async (
  actor: AuthUser,
  options: { status?: Booking["status"]; page?: number } = {},
): Promise<StaffBookingPage> => {
  const filter: Filter<Booking> = {};

  if (options.status) filter.status = options.status;

  if (actor.role === "operator") {
    if (!ObjectId.isValid(actor.id)) {
      return { bookings: [], page: 1, pageSize: STAFF_PAGE_SIZE, total: 0, totalPages: 1 };
    }

    const owned = await trainCollection
      .find({ createdBy: new ObjectId(actor.id) }, { projection: { _id: 1 } })
      .toArray();

    if (owned.length === 0) {
      return { bookings: [], page: 1, pageSize: STAFF_PAGE_SIZE, total: 0, totalPages: 1 };
    }

    filter.trainId = { $in: owned.map((train) => train._id!) };
  }

  const total = await bookingCollection.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / STAFF_PAGE_SIZE));
  const page = Math.min(Math.max(Math.trunc(options.page ?? 1), 1), totalPages);

  const bookings = await bookingCollection
    .find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * STAFF_PAGE_SIZE)
    .limit(STAFF_PAGE_SIZE)
    .toArray();

  if (bookings.length === 0) {
    return { bookings: [], page, pageSize: STAFF_PAGE_SIZE, total, totalPages };
  }

  const trains = await trainCollection
    .find({ _id: { $in: bookings.map((booking) => booking.trainId) } })
    .toArray();
  const trainsById = new Map(trains.map((train) => [train._id!.toHexString(), train]));

  return {
    bookings: bookings.map((booking) =>
      toBookingView(booking, trainsById.get(booking.trainId.toHexString()) ?? null),
    ),
    page,
    pageSize: STAFF_PAGE_SIZE,
    total,
    totalPages,
  };
};

const loadLatestBookingForUser = async (userId: string): Promise<BookingView | null> => {
  const booking = await bookingCollection.findOne({ userId }, { sort: { createdAt: -1 } });
  if (!booking) return null;

  const train = await trainCollection.findOne({ _id: booking.trainId });
  return toBookingView(booking, train);
};

const listBookingsForUser = async (userId: string, limit = 5): Promise<BookingView[]> => {
  const size = Math.min(Math.max(limit, 1), 10);
  const bookings = await bookingCollection.find({ userId }).sort({ createdAt: -1 }).limit(size).toArray();
  if (bookings.length === 0) return [];

  const trains = await trainCollection
    .find({ _id: { $in: bookings.map((booking) => booking.trainId) } })
    .toArray();
  const trainsById = new Map(trains.map((train) => [train._id!.toHexString(), train]));

  return bookings.map((booking) =>
    toBookingView(booking, trainsById.get(booking.trainId.toHexString()) ?? null),
  );
};

export type LoadBookingViewResult =
  | { ok: true; booking: BookingView }
  | { ok: false; message: string };

const loadBookingViewByReference = async (
  bookingReference: string,
  actor: AuthUser,
): Promise<LoadBookingViewResult> => {
  const reference = bookingReference.trim().toUpperCase();
  if (!reference) return { ok: false, message: "Booking reference is required." };

  const booking = await bookingCollection.findOne({ bookingReference: reference });
  // Same answer for "does not exist" and "belongs to someone else".
  if (!booking) return { ok: false, message: "No booking found with that reference." };

  const train = await trainCollection.findOne({ _id: booking.trainId });
  const forbidden =
    (actor.role === "passenger" && booking.userId !== actor.id) ||
    (actor.role === "operator" && (!train || !trainService.canManageTrain(train, actor)));

  if (forbidden) {
    return { ok: false, message: "No booking found with that reference." };
  }

  return { ok: true, booking: toBookingView(booking, train) };
};

export interface BookingPage {
  bookings: BookingView[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface BookingPageOptions {
  status?: Booking["status"];
  page?: number;
  pageSize?: number;
}

// Passenger-facing list: always scoped to the session user, newest first.
const paginateBookingsForUser = async (
  userId: string,
  options: BookingPageOptions = {},
): Promise<BookingPage> => {
  const page = Math.max(Math.trunc(options.page ?? 1), 1);
  const pageSize = Math.min(Math.max(Math.trunc(options.pageSize ?? 5), 1), 20);

  const query: Filter<Booking> = { userId };
  if (options.status) query.status = options.status;

  const total = await bookingCollection.countDocuments(query);
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  // Clamp out-of-range ?page= values instead of rendering an empty page.
  const currentPage = Math.min(page, totalPages);

  const bookings = await bookingCollection
    .find(query)
    .sort({ createdAt: -1 })
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize)
    .toArray();

  const trains =
    bookings.length === 0
      ? []
      : await trainCollection
          .find({ _id: { $in: bookings.map((booking) => booking.trainId) } })
          .toArray();
  const trainsById = new Map(trains.map((train) => [train._id!.toHexString(), train]));

  return {
    bookings: bookings.map((booking) =>
      toBookingView(booking, trainsById.get(booking.trainId.toHexString()) ?? null),
    ),
    page: currentPage,
    pageSize,
    total,
    totalPages,
  };
};

export default {
  createBooking,
  loadBookingsForTrain,
  paginateAllBookingsForStaff,
  loadBookingForUser,
  loadLatestBookingForUser,
  listBookingsForUser,
  loadBookingViewByReference,
  paginateBookingsForUser,
};
