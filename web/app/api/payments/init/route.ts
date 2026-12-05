import { NextResponse } from "next/server"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)

  try {
    const upstream = await fetch(`${apiUrl}/api/v1/payments/init`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: request.headers.get("cookie") ?? "",
      },
      body: JSON.stringify(body ?? {}),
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
