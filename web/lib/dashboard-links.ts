import {
  ClipboardList,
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
      href: "/bookings",
      icon: Ticket,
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
  ],
}

export const roleDescriptions: Record<Role, string> = {
  passenger: "Search trains, book tickets and review your own bookings.",
  operator: "Manage train schedules and review bookings across the network.",
  admin: "Manage trains, bookings and user roles.",
}

export function normalizeRole(role: string | null | undefined): Role {
  return role === "operator" || role === "admin" ? role : "passenger"
}
