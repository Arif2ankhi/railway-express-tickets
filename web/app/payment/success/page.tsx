import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"

export const metadata: Metadata = {
  title: "Payment successful | RailConnect",
  description: "Your payment was completed.",
}

export default function PaymentSuccessPage() {
  return (
    <main className="min-h-[calc(100svh-4rem)] bg-slate-100">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
          <CheckCircle2
            aria-hidden="true"
            className="mx-auto size-12 text-emerald-600"
          />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-navy-950">
            Payment successful
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Your payment was completed. Your booking will be confirmed once the
            provider notification is verified.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/my-bookings"
              className="inline-flex h-10 items-center rounded-lg bg-signal-500 px-4 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
            >
              View my booking
            </Link>
            <Link
              href="/search"
              className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
            >
              Search trains
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none"
            >
              Back to home
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
