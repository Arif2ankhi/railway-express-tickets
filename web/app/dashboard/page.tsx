import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { UserAvatar } from "@/components/auth/user-avatar"
import { getDashboardSummary, type BookingStatus } from "@/lib/admin"
import { getSession } from "@/lib/auth-session"
import { accessDeniedMessage } from "@/lib/dashboard-access"
import {
  canAccessDashboardRoute,
  dashboardLinks,
  normalizeRole,
  roleDescriptions,
  roleLabels,
} from "@/lib/dashboard-links"
import { formatBdt } from "@/lib/stations"
import { getTrains } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Dashboard | RailConnect",
  description: "Manage your RailConnect account and bookings.",
}

const statusLabels: Record<BookingStatus, string> = {
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending payment",
  PAID_UNCONFIRMED: "Paid unconfirmed",
}

const statusStyles: Record<BookingStatus, string> = {
  CONFIRMED: "bg-emerald-50 text-emerald-700",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID_UNCONFIRMED: "bg-rose-50 text-rose-700",
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)]">
      <p className="text-xs font-semibold tracking-[0.14em] text-navy-600 uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-navy-950 tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-navy-600">{hint}</p> : null}
    </div>
  )
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>
}) {
  const session = await getSession()

  if (!session) redirect("/sign-in")

  const { denied } = await searchParams
  const role = normalizeRole(session.user.role)
  const links = dashboardLinks[role].filter(({ href }) =>
    canAccessDashboardRoute(role, href)
  )

  const isStaff = role === "operator" || role === "admin"
  const [summary, trains] = isStaff
    ? await Promise.all([getDashboardSummary(), getTrains()])
    : ([null, []] as const)
  const trainById = new Map(trains.map((train) => [train._id, train]))

  return (
    <div className="space-y-8">
      {denied ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm leading-relaxed text-amber-200"
        >
          <span className="font-semibold">Access denied.</span>{" "}
          {accessDeniedMessage(denied)} You are signed in as{" "}
          {roleLabels[role].toLowerCase()}.
        </p>
      ) : null}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <UserAvatar
            name={session.user.name}
            image={session.user.image}
            size="lg"
          />
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-signal-500 uppercase">
              Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Welcome back, {session.user.name}
            </h1>
            <p className="mt-1 text-sm text-navy-300">{session.user.email}</p>
          </div>
        </div>

        <span className="inline-flex w-fit items-center rounded-full bg-signal-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-signal-500 uppercase">
          {role}
        </span>
      </header>

      <p className="max-w-2xl text-sm leading-relaxed text-navy-300 sm:text-base">
        {roleDescriptions[role]}
      </p>

      {summary ? (
        <section aria-labelledby="overview-heading" className="space-y-4">
          <div>
            <h2
              id="overview-heading"
              className="text-lg font-semibold tracking-tight text-white"
            >
              Network overview
            </h2>
            <p className="mt-1 text-sm text-navy-300">
              Live booking snapshot across all trains.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              label="Total bookings"
              value={summary.bookings.totalBookings}
            />
            <SummaryCard
              label="Tickets sold"
              value={summary.bookings.totalPassengers}
            />
            <SummaryCard
              label="Revenue"
              value={formatBdt(summary.bookings.revenueMinor / 100)}
              hint="Confirmed bookings only"
            />
            <SummaryCard
              label="Confirmed"
              value={summary.bookings.confirmedBookings}
            />
            <SummaryCard
              label="Pending payment"
              value={summary.bookings.pendingBookings}
            />
            <SummaryCard
              label="Paid unconfirmed"
              value={summary.bookings.paidUnconfirmedBookings}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-5 text-navy-950 shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)]">
              <h3 className="text-sm font-semibold">Top trains</h3>
              {summary.topTrains.length === 0 ? (
                <p className="mt-2 text-sm text-navy-600">No bookings yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {summary.topTrains.map((train) => {
                    const meta = trainById.get(train.trainId)
                    return (
                      <li
                        key={train.trainId}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {meta
                              ? `${meta.name} (${meta.number})`
                              : train.trainId}
                          </span>
                          <span className="block text-xs text-navy-600">
                            {train.passengers} passenger
                            {train.passengers === 1 ? "" : "s"}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-navy-900/5 px-2.5 py-1 text-xs font-semibold tabular-nums">
                          {train.bookings} booking
                          {train.bookings === 1 ? "" : "s"}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-white p-5 text-navy-950 shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)]">
              <h3 className="text-sm font-semibold">Recent bookings</h3>
              {summary.recentBookings.length === 0 ? (
                <p className="mt-2 text-sm text-navy-600">No bookings yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {summary.recentBookings.map((booking, index) => (
                    <li
                      key={`${booking.bookingReference ?? "booking"}-${index}`}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-xs">
                          {booking.bookingReference ?? "—"}
                        </span>
                        <span className="block text-xs text-navy-600">
                          {booking.quantity} ticket
                          {booking.quantity === 1 ? "" : "s"} ·{" "}
                          {dateFormatter.format(new Date(booking.createdAt))}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {links.map(({ title, description, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-start gap-4 rounded-2xl bg-white p-5 shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-28px_rgba(3,10,22,0.9)] focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-signal-500"
            >
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold text-navy-950">
                {title}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-navy-600">
                {description}
              </span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="mt-1 ml-auto size-4 shrink-0 text-navy-400 transition group-hover:translate-x-0.5 group-hover:text-signal-600"
            />
          </Link>
        ))}
      </div>

      <p className="text-xs text-navy-400">
        More role-specific tools will appear here as they are built.
      </p>
    </div>
  )
}
