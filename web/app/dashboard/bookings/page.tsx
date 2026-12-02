import type { Metadata } from "next"
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"
import { requireDashboardAccess } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "All bookings | RailConnect",
  description: "Review bookings across the network.",
}

export default async function DashboardBookingsPage() {
  await requireDashboardAccess("/dashboard/bookings")

  return (
    <DashboardPlaceholder
      title="All bookings"
      description="Review every booking across the network. This page is not built yet."
    />
  )
}
