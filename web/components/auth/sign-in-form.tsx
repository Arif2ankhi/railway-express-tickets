"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import { FormField } from "@/components/auth/form-field"
import { GoogleButton } from "@/components/auth/google-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

export function SignInForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const formData = new FormData(event.currentTarget)
    const { error } = await authClient.signIn.email({
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
    })

    if (error) {
      setPending(false)
      setError(error.message ?? "Could not sign you in.")
      return
    }

    router.push("/dashboard")
  }

  return (
    <div className="space-y-6">
      {error ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <GoogleButton
        disabled={pending}
        label="Sign in with Google"
        callbackURL="/dashboard"
        onError={setError}
      />

      <div className="flex items-center gap-3 text-[11px] font-medium tracking-wide text-navy-400 uppercase">
        <span className="h-px flex-1 bg-navy-600/20" />
        or sign in with email
        <span className="h-px flex-1 bg-navy-600/20" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </FormField>

        <FormField label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            maxLength={128}
          />
        </FormField>

        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-xl bg-signal-500 text-base font-semibold text-navy-950 hover:bg-signal-600 focus-visible:ring-signal-500/40"
        >
          {pending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>
    </div>
  )
}
