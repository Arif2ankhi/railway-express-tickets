"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition, type ChangeEvent } from "react"
import { ChevronDown, Loader2 } from "lucide-react"
import { updateUserRole } from "@/app/dashboard/users/actions"
import type { Role } from "@/lib/dashboard-links"
import { toastError, toastSuccess } from "@/lib/toast"

const roles: Array<{ value: Role; label: string }> = [
  { value: "passenger", label: "Passenger" },
  { value: "operator", label: "Operator" },
  { value: "admin", label: "Admin" },
]

function roleLabel(role: Role) {
  return roles.find((option) => option.value === role)?.label ?? role
}

export function RoleSelect({
  userId,
  userName,
  role: initialRole,
}: {
  userId: string
  userName: string
  role: Role
}) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(initialRole)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as Role
    const previous = role

    setRole(next)
    setError(null)

    startTransition(async () => {
      const result = await updateUserRole(userId, next)

      if (!result.ok) {
        setRole(previous)
        setError(result.error)
        toastError("Couldn't update role", result.error)
        return
      }

      toastSuccess(
        "Role updated",
        `${userName} is now ${roleLabel(next).toLowerCase()}.`
      )
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="relative">
        <select
          value={role}
          onChange={handleChange}
          disabled={pending}
          aria-label="Role"
          className="h-9 appearance-none rounded-lg border border-navy-900/15 bg-white pr-8 pl-3 text-sm font-medium text-navy-900 transition focus-visible:ring-2 focus-visible:ring-signal-500/50 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          {roles.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {pending ? (
          <Loader2
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-navy-400"
          />
        ) : (
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-navy-400"
          />
        )}
      </div>

      {error ? (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}
