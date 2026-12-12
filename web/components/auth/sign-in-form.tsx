"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import { FormField } from "@/components/auth/form-field"
import { GoogleButton } from "@/components/auth/google-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { toastError, toastSuccess } from "@/lib/toast"

export function SignInForm({
  next,
  googleEnabled = false,
}: {
  next?: string
  googleEnabled?: boolean
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)

    const formData = new FormData(event.currentTarget)
    const { error } = await authClient.signIn.email({
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
    })

    if (error) {
      setPending(false)
      toastError(
        "Couldn't sign you in",
        error.message ?? "Check your email and password and try again."
      )
      return
    }

    toastSuccess("Signed in", "Welcome back to RailConnect.")
    router.push(next ?? "/dashboard")
  }

  return (
    <div className="space-y-6">
      {googleEnabled ? (
        <>
          <GoogleButton
            disabled={pending}
            label="Sign in with Google"
            callbackURL={next ?? "/dashboard"}
          />

          <div className="flex items-center gap-3 text-[11px] font-medium tracking-wide text-navy-400 uppercase">
            <span className="h-px flex-1 bg-navy-600/20" />
            or sign in with email
            <span className="h-px flex-1 bg-navy-600/20" />
          </div>
        </>
      ) : null}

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
