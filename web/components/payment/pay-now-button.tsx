"use client"

import { useState } from "react"
import { toastError } from "@/lib/toast"

function isGatewayUrl(value: unknown): value is string {
  if (typeof value !== "string") return false

  try {
    const url = new URL(value)
    return (
      url.protocol === "https:" &&
      (url.hostname === "sslcommerz.com" ||
        url.hostname.endsWith(".sslcommerz.com"))
    )
  } catch {
    return false
  }
}

export function PayNowButton({ bookingId }: { bookingId: string }) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleClick() {
    setIsLoading(true)

    try {
      const response = await fetch("/api/payments/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      })
      const result = (await response.json().catch(() => null)) as {
        success?: boolean
        url?: string
        error?: { message?: string }
      } | null

      if (!response.ok || !isGatewayUrl(result?.url)) {
        toastError(
          "Payment could not start",
          result?.error?.message ?? `Booking ${bookingId} could not be paid.`
        )
        return
      }

      window.location.assign(result.url)
    } catch {
      toastError(
        "Payment could not start",
        "The payment service is unreachable."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-signal-500 px-6 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
    >
      {isLoading ? "Starting…" : "Pay now"}
    </button>
  )
}
