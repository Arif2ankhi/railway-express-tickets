"use server"

import { revalidatePath } from "next/cache"
import { getSession } from "@/lib/auth-session"
import { isRole, normalizeRole } from "@/lib/dashboard-links"
import { setUserRole } from "@/lib/users"

export type UpdateRoleResult = { ok: true } | { ok: false; error: string }

export async function updateUserRole(
  userId: string,
  role: string
): Promise<UpdateRoleResult> {
  const session = await getSession()

  if (!session) {
    return { ok: false, error: "You need to be signed in to change roles." }
  }

  if (normalizeRole(session.user.role) !== "admin") {
    return { ok: false, error: "Only admins can change user roles." }
  }

  if (!isRole(role)) {
    return { ok: false, error: "That role does not exist." }
  }

  const updated = await setUserRole(userId, role)

  if (!updated) {
    return { ok: false, error: "That user no longer exists." }
  }

  revalidatePath("/dashboard/users")
  return { ok: true }
}
