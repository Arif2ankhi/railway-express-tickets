import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { UserAvatar } from "@/components/auth/user-avatar"
import { getSession } from "@/lib/auth-session"
import { accessDeniedMessage } from "@/lib/dashboard-access"
import {
  canAccessDashboardRoute,
  dashboardLinks,
  normalizeRole,
  roleDescriptions,
  roleLabels,
} from "@/lib/dashboard-links"

export const metadata: Metadata = {
  title: "Dashboard | RailConnect",
  description: "Manage your RailConnect account and bookings.",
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
