import "server-only"
import { ObjectId, type Document, type Filter } from "mongodb"
import { db } from "@/lib/db"
import { normalizeRole, type Role } from "@/lib/dashboard-links"

const users = db.collection("user")

export type DashboardUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: Role
  createdAt: string | null
}

export async function listUsers(): Promise<DashboardUser[]> {
  const docs = await users
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          createdAt: 1,
        },
      }
    )
    .sort({ createdAt: 1 })
    .toArray()

  return docs.map((doc) => ({
    id: String(doc._id),
    name:
      typeof doc.name === "string" && doc.name.trim()
        ? doc.name
        : "Unnamed user",
    email: typeof doc.email === "string" ? doc.email : "",
    image: typeof doc.image === "string" && doc.image ? doc.image : null,
    role: normalizeRole(typeof doc.role === "string" ? doc.role : null),
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : null,
  }))
}

function userIdFilter(userId: string) {
  const ids: Array<string | ObjectId> = [userId]

  // Better Auth may store the user _id as either a string or an ObjectId.
  if (/^[0-9a-f]{24}$/i.test(userId)) {
    ids.push(new ObjectId(userId))
  }

  return { _id: { $in: ids } } as Filter<Document>
}

export async function getUserRole(userId: string): Promise<Role | null> {
  const doc = await users.findOne(userIdFilter(userId), {
    projection: { role: 1 },
  })

  if (!doc) return null
  return normalizeRole(typeof doc.role === "string" ? doc.role : null)
}

export async function countAdmins() {
  return users.countDocuments({ role: "admin" })
}

export async function setUserRole(userId: string, role: Role) {
  const result = await users.updateOne(userIdFilter(userId), {
    $set: { role, updatedAt: new Date() },
  })

  return result.matchedCount > 0
}
