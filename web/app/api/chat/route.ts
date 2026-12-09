import { NextResponse } from "next/server"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { message: "Request body must be valid JSON." },
      { status: 400 }
    )
  }

  let upstream: Response

  try {
    upstream = await fetch(`${apiUrl}/api/v1/chats/general`, {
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
      { message: "The API server is unreachable." },
      { status: 502 }
    )
  }

  const payload = await upstream.json().catch(() => null)

  return NextResponse.json(
    payload ?? { message: "The API returned an invalid response." },
    { status: upstream.status }
  )
}
