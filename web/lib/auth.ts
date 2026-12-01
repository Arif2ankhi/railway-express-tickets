import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("railwayDB")

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      }
    : undefined

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
  ...(google ? { socialProviders: { google } } : {}),
  user: {
    additionalFields: {
      // Server-owned: passengers cannot choose their own role.
      role: {
        type: ["passenger", "operator", "admin"],
        required: false,
        defaultValue: "passenger",
        input: false,
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
})
