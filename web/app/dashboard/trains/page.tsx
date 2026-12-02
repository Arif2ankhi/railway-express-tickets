import type { Metadata } from "next"
import { TrainForm } from "@/components/dashboard/train-form"
import { requireDashboardAccess } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "Manage trains | RailConnect",
  description: "Create and update train schedules and fares.",
}

export default async function DashboardTrainsPage() {
  await requireDashboardAccess("/dashboard/trains")

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Manage trains
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
          Add a train schedule and fare. New trains are saved under your
          operator account.
        </p>
      </header>

      <TrainForm />
    </div>
  )
}
