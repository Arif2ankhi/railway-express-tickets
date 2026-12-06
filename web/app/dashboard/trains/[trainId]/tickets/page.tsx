import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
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
import { getBookingsByTrain, type BookingSummary } from "@/lib/bookings"
import { formatBdt } from "@/lib/stations"

export const metadata: Metadata = {
  title: "Tickets | RailConnect",
  description: "Review tickets for a train.",
}

const statusLabels: Record<BookingSummary["status"], string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  PAID_UNCONFIRMED: "Paid unconfirmed",
}

const statusStyles: Record<BookingSummary["status"], string> = {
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

export default async function DashboardTrainTicketsPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  await requireDashboardAccess("/dashboard/trains")

  const { trainId } = await params
  const bookings = await getBookingsByTrain(trainId)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/trains"
            className="inline-flex items-center gap-1.5 text-sm text-navy-300 transition hover:text-white focus-visible:ring-3 focus-visible:ring-signal-500/50 focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to trains
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">
            Tickets
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
            {bookings.length === 0
              ? "No bookings for this train yet."
              : `${bookings.length} booking${bookings.length === 1 ? "" : "s"} for this train.`}
          </p>
        </div>
      </header>

      {bookings.length === 0 ? (
        <Card className="bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="py-10">
            <p className="text-base font-semibold">No tickets to show</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-navy-600">
              Bookings made for this train will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="p-0">
            <Table className="text-navy-950">
              <TableHeader>
                <TableRow className="border-navy-900/10 hover:bg-transparent">
                  <TableHead className="pl-4 text-navy-600">
                    Reference
                  </TableHead>
                  <TableHead className="text-navy-600">Passengers</TableHead>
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
                    <TableCell>
                      {booking.tickets
                        .map((ticket) => ticket.passengerName)
                        .join(", ")}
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
    </div>
  )
}
