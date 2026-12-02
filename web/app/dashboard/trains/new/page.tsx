import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { TrainForm } from "@/components/dashboard/train-form"
import { requireDashboardAccess } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "New train | RailConnect",
  description: "Create a new train schedule and fare.",
}

export default async function NewTrainPage() {
  await requireDashboardAccess("/dashboard/trains")

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/dashboard/trains"
          className="inline-flex items-center gap-1.5 text-sm text-navy-300 transition hover:text-white focus-visible:ring-3 focus-visible:ring-signal-500/50 focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to trains
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          New train
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
          Add the schedule and fare. The train is saved under your account.
        </p>
      </header>

      <TrainForm />
    </div>
  )
}
