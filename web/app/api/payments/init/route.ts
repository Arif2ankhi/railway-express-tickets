import { NextResponse } from "next/server"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export async function POST(request: Request) {
  try {
    const upstream = await fetch(`${apiUrl}/api/v1/payments/init`, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    })

    const payload = await upstream.json().catch(() => null)

    return NextResponse.json(
      payload ?? {
        error: {
          code: "BAD_RESPONSE",
          message: "The API returned an invalid response.",
        },
      },
      { status: upstream.status }
    )
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "API_UNREACHABLE",
          message: "The API server is unreachable.",
        },
      },
      { status: 502 }
    )
  }
}
