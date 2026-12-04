import { Router } from "express";
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import bookingController from "./booking.controller.ts";

export const bookingRouter = Router();

bookingRouter.post(
  "/",
  requireAuth,
  requireRole("passenger"),
  bookingController.createBooking,
);

bookingRouter.get("/:bookingId", requireAuth, bookingController.getBookingById);
