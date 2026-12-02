import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { TrainSearch } from "@/components/home/train-search"

export const metadata: Metadata = {
  title: "Search trains | RailConnect",
  description: "Search train schedules and fares across the network.",
}

export default function TrainsPage() {
  return (
    <main className="min-h-[calc(100svh-4rem)] bg-navy-900">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-navy-300 transition hover:text-white focus-visible:ring-3 focus-visible:ring-signal-500/50 focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to home
        </Link>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">
          Search trains
        </h1>

        <div className="mt-8 max-w-4xl">
          <TrainSearch />
        </div>
      </div>
    </main>
  )
}
