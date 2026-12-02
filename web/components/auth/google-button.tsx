"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { googleSignIn } from "@/components/auth/google-sign-in"
import { toastError, toastInfo } from "@/lib/toast"

type GoogleButtonProps = {
  callbackURL?: string
  disabled?: boolean
  label?: string
}

export function GoogleButton({
  callbackURL = "/",
  disabled,
  label = "Continue with Google",
}: GoogleButtonProps) {
  const [pending, setPending] = useState(false)

  async function handleClick() {
    setPending(true)
    toastInfo("Connecting to Google", "Finish signing in to continue.")

    const message = await googleSignIn(callbackURL)

    if (message) {
      setPending(false)
      toastError("Google sign-in failed", message)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-navy-600/25 bg-white text-sm font-medium text-navy-900 transition hover:border-navy-600/45 hover:bg-navy-900/5 focus-visible:ring-4 focus-visible:ring-signal-500/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <GoogleGlyph className="size-4.5" />
      )}
      {label}
    </button>
  )
}

function GoogleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.68-.06-1.34-.18-1.97H12v3.73h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.32 2.98-7.28Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.44l-3.24-2.5c-.9.6-2.05.96-3.38.96a5.94 5.94 0 0 1-5.58-4.1H3.07v2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.42 13.92a6 6 0 0 1 0-3.84V7.5H3.07a10 10 0 0 0 0 9l3.35-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.02c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.5l3.35 2.58A5.94 5.94 0 0 1 12 6.02Z"
      />
    </svg>
  )
}
