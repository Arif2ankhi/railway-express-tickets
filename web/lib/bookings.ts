import { headers } from "next/headers"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export type BookingSummary = {
  id: string
  userId: string
  trainId: string
  providerTransactionId: string
  status: "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED"
  quantity: number
  tickets: { passengerName: string }[]
  totalPaid: { amountMinor: number; currency: string } | null
  bookingReference: string | null
  paymentSucceededAt: string | null
  confirmedAt: string | null
  refundNotice: { code: string; shownAt: string } | null
  createdAt: string
  updatedAt: string
}

export async function getBookingsByTrain(
  trainId: string
): Promise<BookingSummary[]> {
  try {
    const cookie = (await headers()).get("cookie") ?? ""

    const response = await fetch(
      `${apiUrl}/api/v1/bookings?trainId=${encodeURIComponent(trainId)}`,
      { cache: "no-store", headers: { cookie } }
    )

    if (!response.ok) return []

    const payload = (await response.json()) as { data?: BookingSummary[] }
    return payload.data ?? []
  } catch {
    return []
  }
}
