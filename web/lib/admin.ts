import "server-only"
import { headers } from "next/headers"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED"

export type DashboardSummary = {
  bookings: {
    totalBookings: number
    totalPassengers: number
    confirmedBookings: number
    pendingBookings: number
    paidUnconfirmedBookings: number
    revenueMinor: number
  }
  topTrains: {
    trainId: string
    bookings: number
    passengers: number
  }[]
  recentBookings: {
    bookingReference: string | null
    status: BookingStatus
    quantity: number
    createdAt: string
  }[]
}

export async function getDashboardSummary(): Promise<DashboardSummary | null> {
  try {
    const cookie = (await headers()).get("cookie") ?? ""

    const response = await fetch(`${apiUrl}/api/v1/admin/summary`, {
      cache: "no-store",
      headers: { cookie },
    })

    if (!response.ok) return null

    const payload = (await response.json()) as { data?: DashboardSummary }
    return payload.data ?? null
  } catch {
    return null
  }
}
