import type { Request, Response } from "express";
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

  return res.status(201).json({ data: result.booking });
};

export default {
  createBooking,
};
