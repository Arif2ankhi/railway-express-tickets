import type { Metadata } from "next"
import { UserAvatar } from "@/components/auth/user-avatar"
import { RoleSelect } from "@/components/dashboard/role-select"
import { requireDashboardAccess } from "@/lib/dashboard-access"
import { listUsers } from "@/lib/users"

export const metadata: Metadata = {
  title: "Users & roles | RailConnect",
  description: "Review registered users and change their roles.",
}

const joinedFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

export default async function DashboardUsersPage() {
  const { session } = await requireDashboardAccess("/dashboard/users")

  const users = await listUsers()

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Users &amp; roles
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
            Change an account between passenger, operator and admin. Only admins
            can manage user roles.
          </p>
        </div>

        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
          {users.length} {users.length === 1 ? "user" : "users"}
        </span>
      </header>

      <section className="overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-30px_rgba(3,10,22,0.9)]">
        {users.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-navy-600">
            No users have registered yet.
          </p>
        ) : (
          <ul className="divide-y divide-navy-900/10">
            {users.map((user) => (
              <li
                key={user.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar name={user.name} image={user.image} size="md" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold text-navy-950">
                      <span className="truncate">{user.name}</span>
                      {user.id === session.user.id ? (
                        <span className="rounded bg-navy-900/5 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-navy-600 uppercase">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-navy-400">
                      {user.email || "No email"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-xs text-navy-400">
                    {user.createdAt
                      ? joinedFormatter.format(new Date(user.createdAt))
                      : "—"}
                  </span>

                  <RoleSelect
                    key={`${user.id}-${user.role}`}
                    userId={user.id}
                    userName={user.name}
                    role={user.role}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
