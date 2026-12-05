"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ChevronDown, LayoutDashboard, Menu, Ticket, X } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { UserAvatar } from "@/components/auth/user-avatar"
import { authClient } from "@/lib/auth-client"
import { normalizeRole } from "@/lib/dashboard-links"
import { cn } from "@/lib/utils"

const primaryLinks = [
  { label: "Find Trains", href: "/trains" },
  { label: "Your Routes", href: "/my-routes" },
] as const

const routeLinks = [
  { label: "Dhaka → Chattogram", href: "/routes/dhaka-chattogram" },
  { label: "Dhaka → Sylhet", href: "/routes/dhaka-sylhet" },
  { label: "Dhaka → Cox's Bazar", href: "/routes/dhaka-coxs-bazar" },
] as const

const dashboardLink = { label: "Dashboard", href: "/dashboard" } as const
const myBookingsLink = {
  label: "My Bookings",
  href: "/dashboard/my-bookings",
} as const

const focusRing =
  "focus-visible:ring-2 focus-visible:ring-signal-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 focus-visible:outline-none"

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function navLinkClass(active: boolean) {
  return cn(
    "relative inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active ? "text-white" : "text-navy-300 hover:text-white",
    active &&
      "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-signal-500"
  )
}

function AuthActions({
  onNavigate,
  stacked = false,
}: {
  onNavigate?: () => void
  stacked?: boolean
}) {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "h-9 animate-pulse rounded-lg bg-white/10",
          stacked ? "w-full" : "w-28"
        )}
      />
    )
  }

  if (session) {
    return (
      <div
        className={cn(
          "flex items-center gap-2",
          stacked &&
            "w-full justify-between rounded-xl border border-white/10 bg-white/5 p-2"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <UserAvatar
            name={session.user.name}
            image={session.user.image}
            size="sm"
          />
          <span className={cn("min-w-0", !stacked && "hidden xl:block")}>
            <span className="block truncate text-sm font-medium text-white">
              {session.user.name}
            </span>
            {session.user.email ? (
              <span className="block truncate text-xs text-navy-400">
                {session.user.email}
              </span>
            ) : null}
          </span>
        </div>

        <SignOutButton
          onSignedOut={onNavigate}
          className={cn(
            "shrink-0 text-navy-300 hover:bg-white/10 hover:text-white",
            focusRing,
            stacked && "bg-white/5"
          )}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        stacked && "w-full flex-col items-stretch"
      )}
    >
      <Link
        href="/sign-in"
        onClick={onNavigate}
        className={cn(
          "rounded-lg px-3.5 py-2 text-center text-sm font-medium text-navy-300 transition-colors hover:bg-white/5 hover:text-white",
          focusRing
        )}
      >
        Sign in
      </Link>
      <Link
        href="/sign-up"
        onClick={onNavigate}
        className={cn(
          "rounded-lg bg-signal-500 px-4 py-2 text-center text-sm font-semibold text-navy-950 transition-colors hover:bg-signal-600",
          focusRing
        )}
      >
        Sign up
      </Link>
    </div>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const [routesOpen, setRoutesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const routesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!routesOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!routesRef.current?.contains(event.target as Node)) {
        setRoutesOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRoutesOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [routesOpen])

  const closeMenus = () => {
    setRoutesOpen(false)
    setMobileOpen(false)
  }

  const routesActive = pathname.startsWith("/routes")
  const showBookings = session
    ? normalizeRole((session.user as { role?: string }).role) === "passenger"
    : false

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/90 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-6 lg:h-[4.5rem]">
        <Link
          href="/"
          aria-label="RailConnect home"
          onClick={closeMenus}
          className={cn("shrink-0 rounded-xl", focusRing)}
        >
          <Logo
            markClassName="size-9"
            textClassName="text-lg sm:text-xl"
            tagline="Tickets · Routes · Journeys"
          />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              className={navLinkClass(isActive(pathname, link.href))}
            >
              {link.label}
            </Link>
          ))}

          <div ref={routesRef} className="relative">
            <button
              type="button"
              aria-expanded={routesOpen}
              aria-controls="routes-menu"
              aria-haspopup="menu"
              onClick={() => setRoutesOpen((open) => !open)}
              className={navLinkClass(routesActive || routesOpen)}
            >
              Routes
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-3.5 transition-transform duration-200",
                  routesOpen && "rotate-180"
                )}
              />
            </button>

            {routesOpen ? (
              <div
                id="routes-menu"
                role="menu"
                aria-label="Popular routes"
                className="absolute top-full left-0 z-50 mt-2 w-60 rounded-xl border border-white/10 bg-navy-950 p-1.5 shadow-[0_24px_60px_-20px_rgba(2,8,18,0.95)]"
              >
                {routeLinks.map((link) => (
                  <Link
                    key={link.href}
                    role="menuitem"
                    href={link.href}
                    onClick={closeMenus}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-sm transition-colors",
                      pathname === link.href
                        ? "bg-white/10 text-white"
                        : "text-navy-300 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {showBookings ? (
            <Link
              href={myBookingsLink.href}
              aria-current={
                isActive(pathname, myBookingsLink.href) ? "page" : undefined
              }
              className={navLinkClass(isActive(pathname, myBookingsLink.href))}
            >
              <Ticket aria-hidden="true" className="size-4" />
              {myBookingsLink.label}
            </Link>
          ) : null}

          <Link
            href={dashboardLink.href}
            aria-current={
              isActive(pathname, dashboardLink.href) ? "page" : undefined
            }
            className={navLinkClass(isActive(pathname, dashboardLink.href))}
          >
            <LayoutDashboard aria-hidden="true" className="size-4" />
            {dashboardLink.label}
          </Link>
        </nav>

        <div className="hidden items-center lg:flex">
          <AuthActions />
        </div>

        <button
          type="button"
          onClick={() => {
            setRoutesOpen(false)
            setMobileOpen((open) => !open)
          }}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-lg text-navy-300 transition-colors hover:bg-white/5 hover:text-white lg:hidden",
            focusRing
          )}
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-white/10 bg-navy-950 lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto w-full max-w-6xl px-6 py-4"
          >
            <div className="flex flex-col gap-0.5">
              {[
                ...primaryLinks,
                ...routeLinks,
                ...(showBookings ? [myBookingsLink] : []),
                dashboardLink,
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  aria-current={
                    isActive(pathname, link.href) ? "page" : undefined
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(pathname, link.href)
                      ? "bg-white/10 text-white"
                      : "text-navy-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.href === dashboardLink.href ? (
                    <LayoutDashboard aria-hidden="true" className="size-4" />
                  ) : null}
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="my-4 h-px bg-white/10" />

            <AuthActions stacked onNavigate={closeMenus} />
          </nav>
        </div>
      ) : null}
    </header>
  )
}
