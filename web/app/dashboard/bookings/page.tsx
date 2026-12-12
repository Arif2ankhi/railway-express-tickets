import type { Metadata } from "next"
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

export const metadata: Metadata = {
  title: "All bookings | RailConnect",
  description: "Review bookings across the network.",
}

const statusLabels: Record<StaffBooking["status"], string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  PAID_UNCONFIRMED: "Paid unconfirmed",
}

const statusStyles: Record<StaffBooking["status"], string> = {
  CONFIRMED: "bg-emerald-50 text-emerald-700",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID_UNCONFIRMED: "bg-rose-50 text-rose-700",
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export default async function DashboardBookingsPage() {
  const { role } = await requireDashboardAccess("/dashboard/bookings")
  const bookings = await getAllBookings()

  const confirmed = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length
  const pending = bookings.filter(
    (booking) => booking.status === "PENDING_PAYMENT"
  ).length
  const paidUnconfirmed = bookings.filter(
    (booking) => booking.status === "PAID_UNCONFIRMED"
  ).length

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
          {bookings.length} booking{bookings.length === 1 ? "" : "s"}
        </span>
      </header>

      {bookings.length === 0 ? (
        <Card className="bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-navy-900/5">
              <ClipboardList
                aria-hidden="true"
                className="size-6 text-navy-400"
              />
            </span>
            <p className="mt-4 text-base font-semibold">No bookings yet</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-navy-600">
              {role === "admin"
                ? "Bookings will appear here as passengers reserve seats."
                : "Bookings for trains you manage will appear here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Confirmed", value: confirmed },
              { label: "Pending payment", value: pending },
              { label: "Paid unconfirmed", value: paidUnconfirmed },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <p className="text-xs font-medium text-navy-300">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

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
        </>
      )}
    </div>
  )
}
