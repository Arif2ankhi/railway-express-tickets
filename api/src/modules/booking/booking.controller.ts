import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import bookingService from "./booking.service.ts";
import { validateCreateBooking } from "./booking.validation.ts";

const createBooking = async (req: Request, res: Response) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ error: { code: "UNAUTHENTICATED", message: "Authentication required." } });
  }

  const parsed = validateCreateBooking(req.body);
  if (!parsed.ok) {
    return res.status(parsed.status).json({ error: { code: parsed.code, message: parsed.message } });
  }

  const result = await bookingService.createBooking(parsed.value, req.user);
  if (!result.ok) {
    return res.status(result.status).json({ error: { code: result.code, message: result.message } });
  }

  const { _id, ...booking } = result.booking;
  return res.status(201).json({ data: { id: _id?.toHexString(), ...booking } });
};

const getBookingsByTrain = async (req: Request, res: Response) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ error: { code: "UNAUTHENTICATED", message: "Authentication required." } });
  }

  const trainId = typeof req.query.trainId === "string" ? req.query.trainId.trim() : "";
  if (!ObjectId.isValid(trainId)) {
    return res
      .status(400)
      .json({ error: { code: "VALIDATION_ERROR", message: "trainId must be a valid id." } });
  }

  const bookings = await bookingService.loadBookingsForTrain(trainId);
  return res.json({
    data: bookings.map(({ _id, ...booking }) => ({
      id: _id?.toHexString(),
      ...booking,
    })),
  });
};

const getBookingById = async (req: Request, res: Response) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ error: { code: "UNAUTHENTICATED", message: "Authentication required." } });
  }

  const { bookingId } = req.params;
  if (typeof bookingId !== "string") {
    return res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found." } });
  }

  const result = await bookingService.loadBookingForUser(bookingId, req.user);
  if (!result.ok) {
    return res.status(result.status).json({ error: { code: result.code, message: result.message } });
  }

  const { _id, ...booking } = result.booking;
  return res.json({ data: { id: _id?.toHexString(), ...booking, train: result.train } });
};

export default {
  createBooking,
  getBookingsByTrain,
  getBookingById,
};
