import { NextResponse } from "next/server"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export async function GET(request: Request) {
  const search = new URL(request.url).search

  try {
    const upstream = await fetch(`${apiUrl}/api/v1/trains${search}`, {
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

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 400 }
    )
  }

  let upstream: Response

  try {
    upstream = await fetch(`${apiUrl}/api/v1/trains`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: request.headers.get("cookie") ?? "",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    })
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
}
