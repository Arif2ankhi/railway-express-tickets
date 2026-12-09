import {
  ClipboardList,
  MessageCircle,
  Search,
  Ticket,
  TrainFront,
  Users,
  type LucideIcon,
} from "lucide-react"

export type Role = "passenger" | "operator" | "admin"

export type DashboardLink = {
  title: string
  description: string
  href: string
  icon: LucideIcon
}

export const dashboardLinks: Record<Role, DashboardLink[]> = {
  passenger: [
    {
      title: "Find trains",
      description: "Search routes, compare schedules and start a booking.",
      href: "/trains",
      icon: Search,
    },
    {
      title: "My bookings",
      description: "Review your confirmed bookings and tickets.",
      href: "/dashboard/my-bookings",
      icon: Ticket,
    },
    {
      title: "Assistant",
      description: "Ask questions about trains, fares and bookings.",
      href: "/dashboard/chat",
      icon: MessageCircle,
    },
  ],
  operator: [
    {
      title: "Manage trains",
      description: "Create and update train schedules and fares.",
      href: "/dashboard/trains",
      icon: TrainFront,
    },
    {
      title: "All bookings",
      description: "Review bookings across the network.",
      href: "/dashboard/bookings",
      icon: ClipboardList,
    },
    {
      title: "Assistant",
      description: "Ask questions about trains, fares and bookings.",
      href: "/dashboard/chat",
      icon: MessageCircle,
    },
  ],
  admin: [
    {
      title: "Manage trains",
      description: "Create and update train schedules and fares.",
      href: "/dashboard/trains",
      icon: TrainFront,
    },
    {
      title: "All bookings",
      description: "Review bookings across the network.",
      href: "/dashboard/bookings",
      icon: ClipboardList,
    },
    {
      title: "Users & roles",
      description: "Create staff accounts and change user roles.",
      href: "/dashboard/users",
      icon: Users,
    },
    {
      title: "Assistant",
      description: "Ask questions about trains, fares and bookings.",
      href: "/dashboard/chat",
      icon: MessageCircle,
    },
  ],
}

export const roleDescriptions: Record<Role, string> = {
  passenger: "Search trains, book tickets and review your own bookings.",
  operator: "Manage train schedules and review bookings across the network.",
  admin: "Manage trains, bookings and user roles.",
}

export const roleLabels: Record<Role, string> = {
  passenger: "Passenger",
  operator: "Operator",
  admin: "Admin",
}

// Server-side access map for dashboard routes (PERM-006, PERM-007, PERM-009).
export const dashboardRouteAccess: Record<string, Role[]> = {
  "/dashboard/my-bookings": ["passenger"],
  "/dashboard/trains": ["operator", "admin"],
  "/dashboard/bookings": ["operator", "admin"],
  "/dashboard/users": ["admin"],
  "/dashboard/chat": ["passenger", "operator", "admin"],
}

export function canAccessDashboardRoute(role: Role, href: string) {
  // Deny by default inside the dashboard: a route is reachable only if the
  // access map explicitly grants the role.
  if (href === "/dashboard" || href.startsWith("/dashboard/")) {
    return dashboardRouteAccess[href]?.includes(role) ?? false
  }

  return true
}

export function isRole(role: string): role is Role {
  return role === "passenger" || role === "operator" || role === "admin"
}

export function normalizeRole(role: string | null | undefined): Role {
  return role === "operator" || role === "admin" ? role : "passenger"
}
