import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, CalendarDays, Ticket, Users } from "lucide-react"
import { BookingForm } from "@/components/booking/booking-form"
import { getSession } from "@/lib/auth-session"
import { formatBdt } from "@/lib/stations"
import { getTrains } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Booking | RailConnect",
  description: "Review the selected train and complete your booking.",
}

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { trainId } = await params
  const query = await searchParams

  const session = await getSession()
  if (!session) {
    const nextParams = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      const entry = first(value)
      if (entry !== undefined) nextParams.set(key, entry)
    }
    const search = nextParams.toString()
    const next = `/booking/${trainId}${search ? `?${search}` : ""}`
    redirect(`/sign-in?next=${encodeURIComponent(next)}`)
  }

  // Booking submission is passenger-only (docs/api/API_DESIGN.md §4.3).
  if (session.user.role !== "passenger") {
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

          <section className="mt-6 rounded-xl border border-amber-200 bg-white p-6 shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
            <h1 className="text-xl font-semibold tracking-tight text-navy-950">
              Passenger account required
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Bookings can only be completed by passenger accounts. You are
              signed in as an {session.user.role}. Sign out and sign in with a
              passenger account, or create a new passenger account to continue.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-up"
                className="inline-flex h-10 items-center rounded-lg bg-signal-500 px-4 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
              >
                Create passenger account
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
              >
                Go to dashboard
              </Link>
            </div>
          </section>
        </div>
      </main>
    )
  }

  const date = first(query.date) ?? ""
  const requestedPassengers = Number(first(query.passengers))
  const quantity =
    Number.isInteger(requestedPassengers) && requestedPassengers >= 1
      ? Math.min(6, requestedPassengers)
      : 1

  // Train details come from the API, never from tamperable query params.
  const trains = await getTrains()
  const train = trains.find((item) => item._id === trainId)

  if (!train) {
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
            This train could not be found.
          </p>
        </div>
      </main>
    )
  }

  const name = train.name
  const number = train.number
  const from = train.origin
  const to = train.destination
  const fare = train.fare.amountMinor
  const seatsLeft = Math.max(train.capacity - train.confirmedCount, 0)

  const backParams = new URLSearchParams()
  if (from) backParams.set("from", from)
  if (to) backParams.set("to", to)
  if (date) backParams.set("date", date)
  backParams.set("passengers", String(quantity))

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-slate-100">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href={`/search?${backParams.toString()}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition hover:text-navy-950 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to search
        </Link>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-navy-950">
          Booking
        </h1>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
          <p className="text-lg font-semibold text-navy-950">
            {name}
            {number ? (
              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 align-middle text-xs font-medium text-slate-600">
                {number}
              </span>
            ) : null}
          </p>

          {from || to ? (
            <p className="mt-1 text-sm text-slate-600">
              {from} → {to}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            {date ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays
                  aria-hidden="true"
                  className="size-4 text-slate-400"
                />
                {date}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Users aria-hidden="true" className="size-4 text-slate-400" />
              {quantity} passenger{quantity === 1 ? "" : "s"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket aria-hidden="true" className="size-4 text-slate-400" />
              {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} left
            </span>
            {fare > 0 ? (
              <span>Fare {formatBdt(fare / 100)} per ticket</span>
            ) : null}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
          <h2 className="text-base font-semibold text-navy-950">
            Passenger details
          </h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            The first passenger is you by default — you can change the name.
            Enter a name for every additional ticket.
          </p>

          <BookingForm
            trainId={trainId}
            initialQuantity={quantity}
            defaultPassengerName={session.user.name}
            fare={fare}
            seatsLeft={seatsLeft}
          />
        </section>
      </div>
    </main>
  )
}
