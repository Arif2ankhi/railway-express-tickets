import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Eye, Pencil, Plus, Ticket, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import { formatBdt } from "@/lib/stations"
import { getTrains } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Manage trains | RailConnect",
  description: "Create and manage train schedules and fares.",
}

export default async function DashboardTrainsPage() {
  await requireDashboardAccess("/dashboard/trains")

  const trains = await getTrains()

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Trains
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
            {trains.length === 0
              ? "No trains yet. Create the first schedule for your network."
              : `${trains.length} train${trains.length === 1 ? "" : "s"} in the network.`}
          </p>
        </div>

        <Link
          href="/dashboard/trains/new"
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg bg-signal-500 px-3 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/50 focus-visible:outline-none"
        >
          <Plus aria-hidden="true" className="size-4" />
          New train
        </Link>
      </header>

      {trains.length === 0 ? (
        <Card className="bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="flex flex-col items-start gap-3 py-10">
            <p className="text-base font-semibold">No trains to show</p>
            <p className="max-w-md text-sm leading-relaxed text-navy-600">
              Each train needs a name, number, route, schedule and fare before
              passengers can book it.
            </p>
            <Link
              href="/dashboard/trains/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-sm font-semibold text-white transition hover:bg-navy-800 focus-visible:ring-3 focus-visible:ring-signal-500/50 focus-visible:outline-none"
            >
              Create a train
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden bg-white text-navy-950 ring-navy-900/10">
          <CardContent className="p-0">
            <Table className="text-navy-950">
              <TableHeader>
                <TableRow className="border-navy-900/10 hover:bg-transparent">
                  <TableHead className="pl-4 text-navy-600">Train</TableHead>
                  <TableHead className="text-navy-600">Route</TableHead>
                  <TableHead className="text-navy-600">Departure</TableHead>
                  <TableHead className="text-navy-600">Arrival</TableHead>
                  <TableHead className="text-navy-600">Fare</TableHead>
                  <TableHead className="text-navy-600">Seats left</TableHead>
                  <TableHead className="pr-4 text-right text-navy-600">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trains.map((train) => (
                  <TableRow key={train._id} className="border-navy-900/10">
                    <TableCell className="pl-4">
                      <span className="block font-semibold">{train.name}</span>
                      <span className="text-xs text-navy-600">
                        {train.number}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5">
                        {train.origin}
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 text-navy-400"
                        />
                        {train.destination}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {train.departureTime}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {train.arrivalTime}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatBdt(train.fare.amountMinor / 100)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {train.capacity - train.confirmedCount}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          nativeButton={false}
                          title={`View tickets for ${train.name}`}
                          aria-label={`View tickets for ${train.name}`}
                          render={
                            <Link
                              href={`/dashboard/trains/${train._id}/tickets`}
                            />
                          }
                        >
                          <Ticket aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          title="View details — coming soon"
                          aria-label={`View ${train.name}`}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          title="Edit train — coming soon"
                          aria-label={`Edit ${train.name}`}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          title="Delete train — coming soon"
                          aria-label={`Delete ${train.name}`}
                          className="text-destructive"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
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
