import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { client, db } from "@/lib/db"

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
