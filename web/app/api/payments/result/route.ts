import { NextResponse } from "next/server"

const pageFor = (outcome: string | null) => {
  if (outcome === "success") return "/payment/success"
  if (outcome === "cancel") return "/payment/cancel"
  return "/payment/failure"
}

// SSLCommerz posts the gateway result here; bounce it to a normal page.
export async function GET(request: Request) {
  const outcome = new URL(request.url).searchParams.get("outcome")
  return NextResponse.redirect(new URL(pageFor(outcome), request.url), 303)
}

export async function POST(request: Request) {
  const outcome = new URL(request.url).searchParams.get("outcome")
  return NextResponse.redirect(new URL(pageFor(outcome), request.url), 303)
}
