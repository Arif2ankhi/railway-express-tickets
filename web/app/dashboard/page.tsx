import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { UserAvatar } from "@/components/auth/user-avatar"
import { auth } from "@/lib/auth"
import {
  dashboardLinks,
  normalizeRole,
  roleDescriptions,
} from "@/lib/dashboard-links"

export const metadata: Metadata = {
  title: "Dashboard | RailConnect",
  description: "Manage your RailConnect account and bookings.",
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) redirect("/sign-in")

  const role = normalizeRole(session.user.role)
  const links = dashboardLinks[role]

  return (
    <main className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-navy-900 px-4 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_12%_0%,rgba(36,69,110,0.6),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="hero-track absolute inset-x-0 bottom-0 -z-10 h-24"
      />

      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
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
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-navy-300 sm:text-base">
          {roleDescriptions[role]}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

        <p className="mt-8 text-xs text-navy-400">
          More role-specific tools will appear here as they are built.
        </p>
      </div>
    </main>
  )
}
