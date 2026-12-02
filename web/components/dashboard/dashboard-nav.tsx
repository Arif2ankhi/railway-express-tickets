"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, type LucideIcon } from "lucide-react"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { UserAvatar } from "@/components/auth/user-avatar"
import {
  canAccessDashboardRoute,
  dashboardLinks,
  roleLabels,
  type Role,
} from "@/lib/dashboard-links"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:ring-2 focus-visible:ring-signal-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 focus-visible:outline-none"

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`)
}

function NavLinks({
  role,
  horizontal = false,
}: {
  role: Role
  horizontal?: boolean
}) {
  const pathname = usePathname()
  const items: Array<{
    label: string
    href: string
    icon: LucideIcon
    exact?: boolean
  }> = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    ...dashboardLinks[role]
      .filter(({ href }) => canAccessDashboardRoute(role, href))
      .map(({ title, href, icon }) => ({
        label: title,
        href,
        icon,
      })),
  ]

  return (
    <>
      {items.map(({ label, href, icon: Icon, exact }) => {
        const active = isActive(pathname, href, exact)

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2.5 rounded-xl text-sm font-medium transition-colors",
              horizontal ? "shrink-0 px-3 py-2" : "px-3 py-2.5",
              active
                ? "bg-white/10 text-white"
                : "text-navy-300 hover:bg-white/5 hover:text-white",
              focusRing
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "size-4.5 shrink-0",
                active ? "text-signal-500" : "text-navy-400"
              )}
            />
            {label}
          </Link>
        )
      })}
    </>
  )
}

function UserCard({
  user,
  role,
}: {
  user: { name: string; email: string; image?: string | null }
  role: Role
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
      <UserAvatar name={user.name} image={user.image} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{user.name}</p>
        <p className="truncate text-xs text-navy-400">{user.email}</p>
      </div>
      <span className="rounded-full bg-signal-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-signal-500 uppercase">
        {roleLabels[role]}
      </span>
    </div>
  )
}

export function DashboardNav({
  user,
  role,
}: {
  user: { name: string; email: string; image?: string | null }
  role: Role
}) {
  return (
    <>
      <div className="border-b border-white/10 bg-navy-900/80 px-4 py-3 lg:hidden">
        <nav
          aria-label="Dashboard"
          className="flex items-center gap-1 overflow-x-auto"
        >
          <NavLinks role={role} horizontal />
        </nav>
      </div>

      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-[4.5rem] flex h-[calc(100svh-4.5rem)] flex-col gap-6 overflow-y-auto px-4 py-8">
          <UserCard user={user} role={role} />

          <nav aria-label="Dashboard" className="flex flex-col gap-1">
            <NavLinks role={role} />
          </nav>

          <div className="mt-auto">
            <SignOutButton
              className={cn(
                "w-full justify-start text-navy-300 hover:bg-white/10 hover:text-white",
                focusRing
              )}
            />
          </div>
        </div>
      </aside>
    </>
  )
}
