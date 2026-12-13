import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardList } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireDashboardAccess } from "@/lib/dashboard-access"
import { getAllBookings, type StaffBooking } from "@/lib/bookings"
import { formatBdt } from "@/lib/stations"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "All bookings | RailConnect",
  description: "Review bookings across the network.",
}

type Status = StaffBooking["status"]

const statusValues: Status[] = [
  "CONFIRMED",
  "PENDING_PAYMENT",
  "PAID_UNCONFIRMED",
]

const statusLabels: Record<Status, string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  PAID_UNCONFIRMED: "Paid unconfirmed",
}

const statusStyles: Record<Status, string> = {
  CONFIRMED: "bg-emerald-50 text-emerald-700",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID_UNCONFIRMED: "bg-rose-50 text-rose-700",
}

const filters: Array<{ label: string; value: Status | undefined }> = [
  { label: "All", value: undefined },
  ...statusValues.map((value) => ({ label: statusLabels[value], value })),
]

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

function parseStatus(value: string | undefined): Status | undefined {
  return statusValues.find((status) => status === value)
}

function bookingsHref(status: Status | undefined, page: number) {
  const query = new URLSearchParams()
  if (status) query.set("status", status)
  if (page > 1) query.set("page", String(page))

  const suffix = query.toString()
  return `/dashboard/bookings${suffix ? `?${suffix}` : ""}`
}

export default async function DashboardBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { role } = await requireDashboardAccess("/dashboard/bookings")

  const params = await searchParams
  const activeStatus = parseStatus(first(params.status))
  const requestedPage = Number(first(params.page) ?? 1)
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0
      ? Math.trunc(requestedPage)
      : 1

  const result = await getAllBookings({ status: activeStatus, page })
  const bookings = result?.bookings ?? []
  const meta = result?.meta ?? {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  }

  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.pageSize + 1
  const to = Math.min(meta.page * meta.pageSize, meta.total)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            All bookings
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
            {role === "admin"
              ? "Every booking across the network, newest first."
              : "Bookings for the trains you manage, newest first."}
          </p>
        </div>

        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
          {meta.total} booking{meta.total === 1 ? "" : "s"}
        </span>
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
                  : "bg-white/10 text-navy-200 hover:bg-white/15 hover:text-white"
              )}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      {result === null ? (
        <Card className="bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="py-10 text-center">
            <p className="text-sm font-medium">
              We could not load bookings right now.
            </p>
            <p className="mt-1 text-sm text-navy-600">
              Please refresh the page in a moment.
            </p>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-navy-900/5">
              <ClipboardList
                aria-hidden="true"
                className="size-6 text-navy-400"
              />
            </span>
            <p className="mt-4 text-base font-semibold">
              {activeStatus ? "No bookings with this status" : "No bookings yet"}
            </p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-navy-600">
              {activeStatus
                ? "Try another filter or view all bookings."
                : role === "admin"
                  ? "Bookings will appear here as passengers reserve seats."
                  : "Bookings for trains you manage will appear here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="overflow-x-auto p-0">
            <Table className="min-w-[900px] text-navy-950">
              <TableHeader>
                <TableRow className="border-navy-900/10 hover:bg-transparent">
                  <TableHead className="pl-4 text-navy-600">
                    Reference
                  </TableHead>
                  <TableHead className="text-navy-600">Passengers</TableHead>
                  <TableHead className="text-navy-600">Train</TableHead>
                  <TableHead className="text-navy-600">Route</TableHead>
                  <TableHead className="text-navy-600">Qty</TableHead>
                  <TableHead className="text-navy-600">Status</TableHead>
                  <TableHead className="text-navy-600">Total paid</TableHead>
                  <TableHead className="pr-4 text-right text-navy-600">
                    Booked
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id} className="border-navy-900/10">
                    <TableCell className="pl-4 font-mono text-xs">
                      {booking.bookingReference ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-56 truncate">
                      {booking.passengers.length > 0
                        ? booking.passengers.join(", ")
                        : `Passenger ${booking.bookingTransactionId.slice(-6)}`}
                    </TableCell>
                    <TableCell>
                      {booking.train
                        ? `${booking.train.name} (${booking.train.number})`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-xs text-navy-600">
                      {booking.train
                        ? `${booking.train.origin} → ${booking.train.destination}`
                        : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {booking.quantity}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {booking.totalPaid
                        ? formatBdt(booking.totalPaid.amountMinor / 100)
                        : "—"}
                    </TableCell>
                    <TableCell className="pr-4 text-right text-xs text-navy-600 tabular-nums">
                      {dateFormatter.format(new Date(booking.createdAt))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {result && meta.total > 0 ? (
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-navy-300">
            Showing {from}–{to} of {meta.total} booking
            {meta.total === 1 ? "" : "s"}
          </p>

          {meta.totalPages > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {meta.page > 1 ? (
                <Link
                  href={bookingsHref(activeStatus, meta.page - 1)}
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-navy-200 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none"
                >
                  Previous
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-navy-500">
                  Previous
                </span>
              )}

              {Array.from({ length: meta.totalPages }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <Link
                    key={pageNumber}
                    href={bookingsHref(activeStatus, pageNumber)}
                    aria-current={pageNumber === meta.page ? "page" : undefined}
                    className={cn(
                      "min-w-8 rounded-lg border px-2.5 py-1.5 text-center text-xs font-medium tabular-nums transition focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none",
                      pageNumber === meta.page
                        ? "border-signal-500 bg-signal-500 text-navy-950"
                        : "border-white/15 text-navy-200 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {pageNumber}
                  </Link>
                )
              )}

              {meta.page < meta.totalPages ? (
                <Link
                  href={bookingsHref(activeStatus, meta.page + 1)}
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-navy-200 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none"
                >
                  Next
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-navy-500">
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
