import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth-session"
import {
  dashboardRouteAccess,
  normalizeRole,
  roleLabels,
} from "@/lib/dashboard-links"

export async function requireDashboardAccess(path: string) {
  const session = await getSession()

  if (!session) redirect("/sign-in")

  const role = normalizeRole(session.user.role)
  const allowed = dashboardRouteAccess[path] ?? []

  if (!allowed.includes(role)) {
    redirect(`/dashboard?denied=${encodeURIComponent(path)}`)
  }

  return { session, role }
}

export function accessDeniedMessage(path: string) {
  const allowed = dashboardRouteAccess[path]

  if (!allowed) {
    return "You don't have access to that page."
  }

  const names = allowed.map((role) => `${roleLabels[role].toLowerCase()}s`)

  return `That page is only available to ${names.join(" and ")}.`
}
