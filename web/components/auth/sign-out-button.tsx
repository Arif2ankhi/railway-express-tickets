"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type SignOutButtonProps = {
  className?: string
  onSignedOut?: () => void
}

export function SignOutButton({ className, onSignedOut }: SignOutButtonProps) {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut()
        onSignedOut?.()
        router.refresh()
      }}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        className
      )}
    >
      <LogOut aria-hidden="true" className="size-4" />
      Sign out
    </button>
  )
}
