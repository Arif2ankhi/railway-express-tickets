import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"
import { safeNextPath } from "@/lib/navigation"

export const metadata: Metadata = {
  title: "Create account | RailConnect",
  description: "Create a RailConnect account to book train tickets.",
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next: rawNext } = await searchParams
  const next = safeNextPath(rawNext)
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  )

  return (
    <AuthShell
      title="Create your account"
      description="Sign up to search routes, book tickets and manage your journeys."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href={
              next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in"
            }
            className="font-medium text-signal-500 hover:text-signal-600"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <SignUpForm next={next} googleEnabled={googleEnabled} />
    </AuthShell>
  )
}
