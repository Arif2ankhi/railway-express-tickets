import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

const pageFor = (outcome: string | null) => {
  if (outcome === "success") return "/payment/success"
  if (outcome === "cancel") return "/payment/cancel"
  return "/payment/failure"
}

async function confirmBooking(bookingId: string): Promise<boolean> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/payments/success`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ bookingId }),
      cache: "no-store",
    })
    return response.ok
  } catch {
    return false
  }
}

// SSLCommerz posts the gateway result here; bounce it to a normal page.
export async function GET(request: Request) {
  const outcome = new URL(request.url).searchParams.get("outcome")
  return NextResponse.redirect(new URL(pageFor(outcome), request.url), 303)
}

export async function POST(request: Request) {
  const outcome = new URL(request.url).searchParams.get("outcome")

  if (outcome !== "success") {
    return NextResponse.redirect(new URL(pageFor(outcome), request.url), 303)
  }

  const form = await request.formData().catch(() => null)
  const status = form?.get("status")
  const bookingId = form?.get("value_a")

  const confirmed =
    status === "VALID" &&
    typeof bookingId === "string" &&
    ObjectId.isValid(bookingId) &&
    (await confirmBooking(bookingId))

  return NextResponse.redirect(
    new URL(pageFor(confirmed ? "success" : "failure"), request.url),
    303
  )
}
