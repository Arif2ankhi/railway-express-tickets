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

export async function setUserRole(userId: string, role: Role) {
  const ids: Array<string | ObjectId> = [userId]

  // Better Auth may store the user _id as either a string or an ObjectId.
  if (/^[0-9a-f]{24}$/i.test(userId)) {
    ids.push(new ObjectId(userId))
  }

  const result = await users.updateOne(
    { _id: { $in: ids } } as Filter<Document>,
    {
      $set: { role, updatedAt: new Date() },
    }
  )

  return result.matchedCount > 0
}
