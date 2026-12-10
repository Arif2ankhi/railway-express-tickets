import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Ticket,
} from "lucide-react"
import { requireDashboardAccess } from "@/lib/dashboard-access"
import {
  getMyBookings,
  type BookingSummary,
  type MyBooking,
} from "@/lib/bookings"
import { formatBdt } from "@/lib/stations"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "My bookings | RailConnect",
  description: "Review your own bookings and tickets.",
}

type Status = BookingSummary["status"]

const statusMeta: Record<
  Status,
  {
    label: string
    icon: typeof CheckCircle2
    className: string
    tile: string
  }
> = {
  CONFIRMED: {
    label: "Confirmed",
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    tile: "border-emerald-200 bg-emerald-50",
  },
  PENDING_PAYMENT: {
    label: "Pending",
    icon: Clock,
    className: "border-amber-200 bg-amber-50 text-amber-700",
    tile: "border-amber-200 bg-amber-50",
  },
  PAID_UNCONFIRMED: {
    label: "Paid unconfirmed",
    icon: AlertTriangle,
    className: "border-rose-200 bg-rose-50 text-rose-700",
    tile: "border-rose-200 bg-rose-50",
  },
}

const filters: Array<{ label: string; value?: Status }> = [
  { label: "All" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Pending", value: "PENDING_PAYMENT" },
  { label: "Paid unconfirmed", value: "PAID_UNCONFIRMED" },
]

const STATUS_VALUES: Status[] = [
  "CONFIRMED",
  "PENDING_PAYMENT",
  "PAID_UNCONFIRMED",
]

const timeZone = "Asia/Dhaka"

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  timeZone,
})
const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone,
})
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone,
})

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

function parseStatus(value: string | undefined): Status | undefined {
  return STATUS_VALUES.find((status) => status === value)
}

function bookingsHref(status: Status | undefined, page: number) {
  const query = new URLSearchParams()
  if (status) query.set("status", status)
  if (page > 1) query.set("page", String(page))

  const suffix = query.toString()
  return `/dashboard/my-bookings${suffix ? `?${suffix}` : ""}`
}

function StatusBadge({ status }: { status: Status }) {
  const { label, icon: Icon, className } = statusMeta[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        className
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </span>
  )
}

function BookingRow({ booking }: { booking: MyBooking }) {
  const bookedAt = new Date(booking.createdAt)
  const tile = statusMeta[booking.status].tile
  const route = booking.train
    ? `${booking.train.origin} → ${booking.train.destination}`
    : "Train details unavailable"
  const trainLine = booking.train
    ? `${booking.train.name} · ${booking.train.number} · ${booking.train.departureTime}`
    : null
  const price = booking.totalPaid
    ? formatBdt(Math.round(booking.totalPaid.amountMinor / 100))
    : "—"

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
      <div
        className={cn(
          "grid w-14 shrink-0 place-items-center rounded-xl border py-1.5",
          tile
        )}
      >
        <span className="text-lg leading-tight font-semibold text-navy-950 tabular-nums">
          {dayFormatter.format(bookedAt)}
        </span>
        <span className="text-[11px] font-semibold tracking-wide text-navy-600 uppercase">
          {monthFormatter.format(bookedAt)}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-navy-950">{route}</p>
        {trainLine ? (
          <p className="mt-0.5 truncate text-xs text-navy-600">{trainLine}</p>
        ) : null}
        <p className="mt-1 truncate text-xs text-navy-600">
          {booking.quantity} ticket{booking.quantity === 1 ? "" : "s"} ·{" "}
          {booking.passengers.join(", ") || "No passenger names"}
        </p>
        <p className="mt-1 text-[11px] text-navy-400">
          Booked {dateFormatter.format(bookedAt)} ·{" "}
          <span className="font-mono">
            {booking.bookingReference ?? booking.bookingTransactionId}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
        <StatusBadge status={booking.status} />
        <span className="text-sm font-semibold text-navy-950 tabular-nums">
          {price}
        </span>
      </div>
    </li>
  )
}

export default async function MyBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireDashboardAccess("/dashboard/my-bookings")

  const params = await searchParams
  const activeStatus = parseStatus(first(params.status))
  const requestedPage = Number(first(params.page) ?? 1)
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0
      ? Math.trunc(requestedPage)
      : 1

  const result = await getMyBookings({ status: activeStatus, page })
  const bookings = result?.bookings ?? []
  const meta = result?.meta ?? { page: 1, pageSize: 5, total: 0, totalPages: 1 }

  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.pageSize + 1
  const to = Math.min(meta.page * meta.pageSize, meta.total)

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-signal-500 uppercase">
          Your account
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          My bookings
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-navy-300">
          Tickets and payment history. Your latest bookings appear first.
        </p>
      </header>

      <nav aria-label="Filter bookings" className="flex flex-wrap gap-2">
        {filters.map(({ label, value }) => {
          const active = value === activeStatus

          return (
            <Link
              key={label}
              href={bookingsHref(value, 1)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none",
                active
                  ? "bg-signal-500 text-navy-950"
                  : "text-navy-200 bg-white/10 hover:bg-white/15 hover:text-white"
              )}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <section className="overflow-hidden rounded-2xl bg-white text-navy-950 shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)]">
        {result === null ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium">
              We could not load your bookings right now.
            </p>
            <p className="mt-1 text-sm text-navy-600">
              Please refresh the page in a moment.
            </p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-navy-900/5">
              <Ticket aria-hidden="true" className="size-5 text-navy-600" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                {activeStatus
                  ? "No bookings with this status"
                  : "No bookings yet"}
              </p>
              <p className="mt-1 text-sm text-navy-600">
                {activeStatus
                  ? "Try another filter or view all bookings."
                  : "Search a route and your tickets will show up here."}
              </p>
            </div>
            <Link
              href="/trains"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-signal-500 px-3.5 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
            >
              <Search aria-hidden="true" className="size-4" />
              Find trains
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-navy-900/5">
            {bookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>

      {result && meta.total > 0 ? (
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-navy-300">
            Showing {from}–{to} of {meta.total} booking
            {meta.total === 1 ? "" : "s"}
          </p>

          {meta.totalPages > 1 ? (
            <div className="flex items-center gap-2">
              {meta.page > 1 ? (
                <Link
                  href={bookingsHref(activeStatus, meta.page - 1)}
                  className="text-navy-200 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none"
                >
                  Previous
                </Link>
              ) : (
                <span className="text-navy-500 cursor-not-allowed rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium">
                  Previous
                </span>
              )}

              <span className="text-xs text-navy-300 tabular-nums">
                Page {meta.page} of {meta.totalPages}
              </span>

              {meta.page < meta.totalPages ? (
                <Link
                  href={bookingsHref(activeStatus, meta.page + 1)}
                  className="text-navy-200 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none"
                >
                  Next
                </Link>
              ) : (
                <span className="text-navy-500 cursor-not-allowed rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium">
                  Next
                </span>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
