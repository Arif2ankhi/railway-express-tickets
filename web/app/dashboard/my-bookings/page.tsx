import type { Metadata } from "next"
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardAccess } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "My bookings | RailConnect",
  description: "Review your own bookings and tickets.",
}

export default async function MyBookingsPage() {
  await requireDashboardAccess("/dashboard/my-bookings")

  return (
    <DashboardPlaceholder
      title="My bookings"
      description="Your confirmed bookings and tickets will appear here. This page is not built yet."
    />
  )
}
