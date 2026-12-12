"use client"

import { useEffect, useRef, useState } from "react"
import { SendHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChatMarkdown } from "@/components/dashboard/chat-markdown"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
}

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hi! Ask me about train schedules, fares or your bookings. I'm here to help.",
  },
]

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    viewportRef.current?.scrollTo({
      top: viewportRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, isSending])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || isSending) return

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content },
    ])
    setInput("")
    setIsSending(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat: content }),
      })
      const payload = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            payload?.message ??
            "The assistant is unavailable right now. Please try again.",
        },
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "I couldn't reach the server. Please try again.",
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_-30px_rgba(3,10,22,0.9)]">
      <div
        ref={viewportRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {message.role === "user" ? (
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-navy-900 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-white">
                {message.content}
              </p>
            ) : (
              <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-navy-900/5 px-4 py-2.5 text-sm leading-relaxed text-navy-950">
                <ChatMarkdown content={message.content} />
              </div>
            )}
          </div>
        ))}
        {isSending ? (
          <div className="flex justify-start">
            <p
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-navy-900/5 px-4 py-2.5 text-sm text-navy-600"
            >
              <Spinner className="size-3.5" />
              Thinking
            </p>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 border-t border-navy-900/10 p-3 sm:p-4"
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={1000}
          placeholder="Ask about trains, bookings or fares…"
          aria-label="Message"
          className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-navy-900/15 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-navy-400 focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:outline-none"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || isSending}
          aria-label="Send message"
          className="size-11 shrink-0 rounded-xl bg-signal-600 text-white hover:bg-signal-500"
        >
          {isSending ? (
            <Spinner className="size-5" />
          ) : (
            <SendHorizontal className="size-5" />
          )}
        </Button>
      </form>
    </div>
  )
}
