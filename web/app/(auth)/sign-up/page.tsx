import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Create account | RailConnect",
  description: "Create a RailConnect account to book train tickets.",
}

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Sign up to search routes, book tickets and manage your journeys."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-signal-500 hover:text-signal-600"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <SignUpForm />
    </AuthShell>
  )
}
