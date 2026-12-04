import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ArrowLeft, ArrowRight, CalendarDays, Users } from "lucide-react"
import { PayNowButton } from "@/components/payment/pay-now-button"
import { getSession } from "@/lib/auth-session"
import { formatBdt } from "@/lib/stations"

export const metadata: Metadata = {
  title: "Payment | RailConnect",
  description: "Review your booking and continue to payment.",
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

type BookingDetail = {
  id: string
  status: string
  quantity: number
  tickets: { passengerName: string }[]
  createdAt: string
  train: {
    name: string
    number: string
    origin: string
    destination: string
    departureTime: string
    arrivalTime: string
    fare: { amountMinor: number; currency: string }
  } | null
}

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: "Unpaid",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid, unconfirmed",
}

async function getBooking(bookingId: string): Promise<BookingDetail | null> {
  const cookie = (await headers()).get("cookie") ?? ""

  try {
    const response = await fetch(`${apiUrl}/api/v1/bookings/${bookingId}`, {
      headers: { cookie },
      cache: "no-store",
    })

    if (!response.ok) return null

    const payload = (await response.json()) as { data?: BookingDetail }
    return payload.data ?? null
  } catch {
    return null
  }
}

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ bookingId: string }>
}) {
  const { bookingId } = await params

  const session = await getSession()
  if (!session) {
    redirect(`/sign-in?next=${encodeURIComponent(`/payment/${bookingId}`)}`)
  }

  const booking = await getBooking(bookingId)

  if (!booking) {
    return (
      <main className="min-h-[calc(100svh-4rem)] bg-slate-100">
        <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition hover:text-navy-950 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to search
          </Link>
          <p className="mt-6 rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-600">
            This booking could not be found.
          </p>
        </div>
      </main>
    )
  }

  const train = booking.train
  const total = train ? train.fare.amountMinor * booking.quantity : 0
  const statusLabel = statusLabels[booking.status] ?? booking.status

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-slate-100">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition hover:text-navy-950 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to search
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-navy-950">
            Payment
          </h1>
          <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            {statusLabel}
          </span>
        </div>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-navy-950">
                {train?.name ?? "Train unavailable"}
                {train?.number ? (
                  <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 align-middle text-xs font-medium text-slate-600">
                    {train.number}
                  </span>
                ) : null}
              </p>
              {train ? (
                <>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    {train.origin}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 text-slate-400"
                    />
                    {train.destination}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Departure {train.departureTime} · Arrival{" "}
                    {train.arrivalTime}
                  </p>
                </>
              ) : null}
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500">Booking ID</p>
              <p className="font-mono text-sm font-semibold text-navy-950">
                {booking.id}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays
                aria-hidden="true"
                className="size-4 text-slate-400"
              />
              Booked {new Date(booking.createdAt).toLocaleDateString("en-GB")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users aria-hidden="true" className="size-4 text-slate-400" />
              {booking.quantity} passenger
              {booking.quantity === 1 ? "" : "s"}
            </span>
            {train ? (
              <span>{formatBdt(train.fare.amountMinor / 100)} per ticket</span>
            ) : null}
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <h2 className="text-sm font-semibold text-navy-950">Passengers</h2>
            <ul className="mt-2 space-y-1.5">
              {booking.tickets.map((ticket, index) => (
                <li
                  key={`${ticket.passengerName}-${index}`}
                  className="flex items-baseline gap-2 text-sm text-slate-700"
                >
                  <span className="w-5 text-xs text-slate-400 tabular-nums">
                    {index + 1}.
                  </span>
                  {ticket.passengerName}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex flex-col gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              Total{" "}
              <span className="text-xl font-semibold text-navy-950">
                {formatBdt(total / 100)}
              </span>
            </p>
            <PayNowButton bookingId={booking.id} />
          </div>
        </section>
      </div>
    </main>
  )
}
