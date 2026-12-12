import type { AuthUser } from "../identity/auth.middleware.ts";
import bookingService from "../booking/booking.service.ts";
import paymentService, { type PaymentView } from "../payment/payment.service.ts";

/**
 * Tools the assistant may call. Every executor is read-only, and every data
 * lookup is scoped by the session user inside the executor - never by an
 * argument the model can invent.
 */

export const TOOL_DECLARATIONS = [
  {
    type: "function" as const,
    name: "get_my_latest_booking",
    description:
      "The signed-in user's most recent booking, including its booking reference, status, seats, train details, and the transaction ID recorded for it. Use when the user asks about their latest booking, confirmation, ticket, or transaction ID for their own booking.",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "get_my_bookings",
    description:
      "List the signed-in user's own bookings, newest first. Use when the user forgot their booking reference or asks to see their bookings.",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "How many bookings to return, 1-10. Defaults to 5." },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "get_booking_details",
    description:
      "Look up one booking by its booking reference (e.g. RX-1234). Passengers can only look up their own bookings; operators and admins can look up any booking.",
    parameters: {
      type: "object",
      properties: {
        bookingReference: { type: "string", description: "The booking reference shown on the ticket." },
      },
      required: ["bookingReference"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "get_recent_payments",
    description:
      "Operators and admins only: the latest successful payment transaction across all bookings. Admins may also request up to 10 recent transactions. Never call this for a passenger.",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "How many transactions to return. Defaults to 1, maximum 10." },
      },
      additionalProperties: false,
    },
  },
];

export interface ToolResult {
  ok: boolean;
  data?: unknown;
  error?: { code: string; message: string };
}

const isStaff = (actor: AuthUser): boolean => actor.role === "admin" || actor.role === "operator";

// Passengers only ever see their own payment details, without validation ids.
const toPassengerPayment = (payment: PaymentView) => ({
  provider: payment.provider,
  providerTransactionId: payment.providerTransactionId,
  status: payment.status,
  amount: payment.amount,
  receivedAt: payment.receivedAt,
});

const readLimit = (args: Record<string, unknown>, fallback: number): number => {
  const raw = typeof args.limit === "number" ? args.limit : Number(args.limit);
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(Math.max(Math.trunc(raw), 1), 10);
};

const unauthorized: ToolResult = {
  ok: false,
  error: { code: "FORBIDDEN", message: "This information is not available for your account." },
};

export const executeTool = async (
  name: string,
  args: Record<string, unknown>,
  actor: AuthUser,
): Promise<ToolResult> => {
  try {
    switch (name) {
      case "get_my_latest_booking": {
        const booking = await bookingService.loadLatestBookingForUser(actor.id);
        if (!booking) {
          return {
            ok: true,
            data: {
              found: false,
              note: "This account has no bookings yet.",
            },
          };
        }

        const payment = booking.id ? await paymentService.loadPaymentForBooking(booking.id) : null;
        return {
          ok: true,
          data: {
            found: true,
            booking,
            payment: payment ? toPassengerPayment(payment) : null,
            note: payment
              ? "payment.providerTransactionId is the payment transaction ID."
              : "No successful payment is recorded for this booking yet, so booking.bookingTransactionId is the only transaction reference.",
          },
        };
      }

      case "get_my_bookings": {
        const bookings = await bookingService.listBookingsForUser(actor.id, readLimit(args, 5));
        return {
          ok: true,
          data: { count: bookings.length, bookings },
        };
      }

      case "get_booking_details": {
        const reference = typeof args.bookingReference === "string" ? args.bookingReference : "";
        if (!reference.trim()) {
          return { ok: false, error: { code: "INVALID_INPUT", message: "Booking reference is required." } };
        }

        const result = await bookingService.loadBookingViewByReference(reference, actor);
        if (!result.ok) {
          return { ok: false, error: { code: "NOT_FOUND", message: result.message } };
        }

        const payment = result.booking.id
          ? await paymentService.loadPaymentForBooking(result.booking.id)
          : null;
        return {
          ok: true,
          data: {
            booking: result.booking,
            payment: payment ? (actor.role === "admin" ? payment : toPassengerPayment(payment)) : null,
          },
        };
      }

      case "get_recent_payments": {
        if (!isStaff(actor)) return unauthorized;

        const isAdmin = actor.role === "admin";
        const limit = isAdmin ? readLimit(args, 1) : 1;
        const latest = await paymentService.loadLatestPayment();
        if (!latest) {
          return { ok: true, data: { count: 0, payments: [], note: "No successful payments recorded." } };
        }

        // Operators only ever see the latest payment, without the validation
        // id or booking id. Only admins may read the wider payment list.
        if (!isAdmin) {
          return { ok: true, data: { count: 1, payments: [toPassengerPayment(latest)] } };
        }

        // loadLatestPayment is the hot path; wider listings fall back to the
        // existing collection read and are sorted/sliced here.
        if (limit === 1) {
          return { ok: true, data: { count: 1, payments: [latest] } };
        }

        const all = await paymentService.loadAllPayments();
        const payments = all
          .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime())
          .slice(0, limit)
          .map((payment) => ({
            provider: payment.provider,
            providerTransactionId: payment.providerTransactionId,
            providerValidationId: payment.providerValidationId ?? null,
            status: payment.status,
            amount: {
              amountMinor: payment.amount.amountMinor.toNumber(),
              currency: payment.amount.currency,
            },
            receivedAt: payment.receivedAt.toISOString(),
            bookingId: payment.bookingId.toHexString(),
          }));

        return { ok: true, data: { count: payments.length, payments } };
      }

      default:
        return { ok: false, error: { code: "UNKNOWN_TOOL", message: `Unknown tool: ${name}` } };
    }
  } catch (error) {
    console.error(`Chat tool ${name} failed:`, error);
    return {
      ok: false,
      error: { code: "TOOL_FAILED", message: "That lookup failed. Please try again." },
    };
  }
};
