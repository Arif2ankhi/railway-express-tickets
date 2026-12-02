export interface CreateTrainInput {
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: {
    amountMinor: number;
  };
}

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export type CreateTrainValidation =
  | { ok: true; value: CreateTrainInput }
  | { ok: false; status: 400 | 403; code: string; message: string };

const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;

export const validateCreateTrain = (body: unknown): CreateTrainValidation => {
  if (typeof body !== "object" || body === null) {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message: "Request body is required." };
  }

  const input = body as Record<string, unknown>;

  // Server-owned fields: never accepted from the client.
  if (input.capacity !== undefined || input.confirmedCount !== undefined) {
    return {
      ok: false,
      status: 403,
      code: "CAPACITY_CHANGE_FORBIDDEN",
      message: "capacity and confirmedCount are server-owned.",
    };
  }

  const name = readString(input.name);
  const number = readString(input.number);
  const origin = readString(input.origin);
  const destination = readString(input.destination);
  const departureTime = readString(input.departureTime);
  const arrivalTime = readString(input.arrivalTime);

  if (!name || !number || !origin || !destination || !departureTime || !arrivalTime) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: "name, number, origin, destination, departureTime and arrivalTime are required.",
    };
  }

  if (!timePattern.test(departureTime) || !timePattern.test(arrivalTime)) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: "departureTime and arrivalTime must use HH:mm.",
    };
  }

  const fare = input.fare;
  if (typeof fare !== "object" || fare === null) {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message: "fare is required." };
  }

  const amountMinor = (fare as Record<string, unknown>).amountMinor;
  if (typeof amountMinor !== "number" || !Number.isInteger(amountMinor) || amountMinor <= 0) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: "fare.amountMinor must be a positive integer.",
    };
  }

  const currency = (fare as Record<string, unknown>).currency;
  if (currency !== undefined && currency !== "BDT") {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      message: "fare.currency must be BDT.",
    };
  }

  return {
    ok: true,
    value: { name, number, origin, destination, departureTime, arrivalTime, fare: { amountMinor } },
  };
};
