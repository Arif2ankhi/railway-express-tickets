import { ObjectId } from "mongodb";

export interface CreateBookingInput {
  trainId: string;
  quantity: number;
  passengerNames: string[];
}

export type CreateBookingValidation =
  | { ok: true; value: CreateBookingInput }
  | { ok: false; status: 400; code: string; message: string };

const MAX_QUANTITY = 100;

const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;

export const validateCreateBooking = (body: unknown): CreateBookingValidation => {
  if (typeof body !== "object" || body === null) {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message: "Request body is required." };
  }

  const input = body as Record<string, unknown>;

  const trainId = readString(input.trainId);
  if (!trainId || !ObjectId.isValid(trainId)) {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message: "trainId must be a valid id." };
  }

  const quantity = input.quantity;
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: `quantity must be an integer between 1 and ${MAX_QUANTITY}.`,
    };
  }

  if (!Array.isArray(input.passengerNames)) {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message: "passengerNames must be an array." };
  }

  const passengerNames = input.passengerNames.map((name) => readString(name));
  if (passengerNames.some((name) => name === undefined)) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Every passenger name must be a non-empty string.",
    };
  }

  if (passengerNames.length !== quantity) {
    return {
      ok: false,
      status: 400,
      code: "PASSENGER_COUNT_MISMATCH",
      message: "Passenger name count must equal ticket quantity.",
    };
  }

  return {
    ok: true,
    value: {
      trainId,
      quantity,
      passengerNames: passengerNames as string[],
    },
  };
};
