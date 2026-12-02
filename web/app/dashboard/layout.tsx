import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { getSession } from "@/lib/auth-session"
import { normalizeRole } from "@/lib/dashboard-links"

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await getSession()

  if (!session) redirect("/sign-in")

  const role = normalizeRole(session.user.role)

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-navy-900 text-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col lg:flex-row">
        <DashboardNav
          role={role}
          user={{
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
          }}
        />

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
