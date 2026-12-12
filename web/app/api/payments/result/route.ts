import { NextResponse } from "next/server"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

const pageFor = (outcome: string | null) => {
  if (outcome === "success") return "/payment/success"
  if (outcome === "cancel") return "/payment/cancel"
  return "/payment/failure"
}

async function confirmBooking(payload: URLSearchParams): Promise<boolean> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/payments/success`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: payload.toString(),
      redirect: "manual",
      cache: "no-store",
    })
    return response.status === 303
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
  const payload = new URLSearchParams()

  if (form) {
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") payload.append(key, value)
    }
  }

  const confirmed =
    status === "VALID" &&
    payload.has("value_a") &&
    payload.has("val_id") &&
    payload.has("tran_id") &&
    (await confirmBooking(payload))

  return NextResponse.redirect(
    new URL(pageFor(confirmed ? "success" : "failure"), request.url),
    303
  )
}
