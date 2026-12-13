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

export type MyBooking = {
  id: string
  bookingReference: string | null
  status: BookingSummary["status"]
  quantity: number
  passengers: string[]
  totalPaid: { amountMinor: number; currency: string } | null
  bookingTransactionId: string
  confirmedAt: string | null
  createdAt: string
  train: {
    name: string
    number: string
    origin: string
    destination: string
    departureTime: string
    arrivalTime: string
  } | null
}

export type MyBookingsMeta = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type MyBookingsResult = {
  bookings: MyBooking[]
  meta: MyBookingsMeta
}

export type StaffBooking = {
  id: string
  bookingReference: string | null
  status: BookingSummary["status"]
  quantity: number
  passengers: string[]
  totalPaid: { amountMinor: number; currency: string } | null
  bookingTransactionId: string
  confirmedAt: string | null
  createdAt: string
  train: {
    name: string
    number: string
    origin: string
    destination: string
    departureTime: string
    arrivalTime: string
  } | null
}

export type StaffBookingsMeta = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type StaffBookingsResult = {
  bookings: StaffBooking[]
  meta: StaffBookingsMeta
}

export async function getAllBookings(params: {
  status?: StaffBooking["status"]
  page?: number
} = {}): Promise<StaffBookingsResult | null> {
  try {
    const cookie = (await headers()).get("cookie") ?? ""
    const query = new URLSearchParams()

    if (params.status) query.set("status", params.status)
    if (params.page && params.page > 1) query.set("page", String(params.page))

    const suffix = query.toString() ? `?${query.toString()}` : ""

    const response = await fetch(`${apiUrl}/api/v1/bookings/all${suffix}`, {
      cache: "no-store",
      headers: { cookie },
    })

    if (!response.ok) return null

    const payload = (await response.json()) as {
      data?: StaffBooking[]
      meta?: StaffBookingsMeta
    }

    return {
      bookings: payload.data ?? [],
      meta: payload.meta ?? {
        page: params.page ?? 1,
        pageSize: 10,
        total: payload.data?.length ?? 0,
        totalPages: 1,
      },
    }
  } catch {
    return null
  }
}

export async function getMyBookings(params: {
  status?: BookingSummary["status"]
  page?: number
}): Promise<MyBookingsResult | null> {
  try {
    const cookie = (await headers()).get("cookie") ?? ""
    const query = new URLSearchParams()

    if (params.status) query.set("status", params.status)
    if (params.page && params.page > 1) query.set("page", String(params.page))

    const suffix = query.toString() ? `?${query.toString()}` : ""
    const response = await fetch(`${apiUrl}/api/v1/bookings/mine${suffix}`, {
      cache: "no-store",
      headers: { cookie },
    })

    if (!response.ok) return null

    const payload = (await response.json()) as {
      data?: MyBooking[]
      meta?: MyBookingsMeta
    }

    return {
      bookings: payload.data ?? [],
      meta: payload.meta ?? {
        page: params.page ?? 1,
        pageSize: 5,
        total: payload.data?.length ?? 0,
        totalPages: 1,
      },
    }
  } catch {
    return null
  }
}
