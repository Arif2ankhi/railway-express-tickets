import type { Metadata } from "next"
import { Chat } from "@/components/dashboard/chat"

export const metadata: Metadata = {
  title: "Assistant | RailConnect",
  description: "Ask questions about trains, bookings and fares.",
}

export default function ChatPage() {
  return (
    <div className="flex h-[calc(100svh-10rem)] min-h-100 flex-col space-y-5">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-signal-500 uppercase">
          Assistant
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          How can I help?
        </h1>
      </header>

      <Chat />
    </div>
  )
}
