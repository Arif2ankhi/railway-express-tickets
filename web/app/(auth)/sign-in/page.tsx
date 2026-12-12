import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { LayoutDashboard } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"
import { SignOutButton } from "@/components/auth/sign-out-button"
import { UserAvatar } from "@/components/auth/user-avatar"
import { auth } from "@/lib/auth"
import { safeNextPath } from "@/lib/navigation"

export const metadata: Metadata = {
  title: "Sign in | RailConnect",
  description: "Sign in to your RailConnect account.",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next: rawNext } = await searchParams
  const next = safeNextPath(rawNext)
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  )
  const session = await auth.api.getSession({ headers: await headers() })

  if (session) {
    return (
      <AuthShell
        title="You're already signed in"
        description="Continue to your dashboard or sign out of this account."
        footer={
          <Link
            href="/"
            className="font-medium text-signal-500 hover:text-signal-600"
          >
            Back to home
          </Link>
        }
      >
        <div className="flex flex-col items-center text-center">
          <UserAvatar
            name={session.user.name}
            image={session.user.image}
            size="lg"
          />
          <p className="mt-4 text-base font-semibold text-navy-950">
            {session.user.name}
          </p>
          <p className="text-sm text-navy-600">{session.user.email}</p>
        </div>

        <div className="mt-6 space-y-2">
          <Link
            href={next ?? "/dashboard"}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-signal-500 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-4 focus-visible:ring-signal-500/40 focus-visible:outline-none"
          >
            <LayoutDashboard aria-hidden="true" className="size-4" />
            {next ? "Continue" : "Go to dashboard"}
          </Link>

          <SignOutButton className="h-11 w-full rounded-xl border border-navy-600/25 text-navy-800 hover:bg-navy-900/5 focus-visible:ring-4 focus-visible:ring-signal-500/25 focus-visible:outline-none" />
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in with your email and password to continue."
      footer={
        <p>
          New to RailConnect?{" "}
          <Link
            href={
              next ? `/sign-up?next=${encodeURIComponent(next)}` : "/sign-up"
            }
            className="font-medium text-signal-500 hover:text-signal-600"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <SignInForm next={next} googleEnabled={googleEnabled} />
    </AuthShell>
  )
}
