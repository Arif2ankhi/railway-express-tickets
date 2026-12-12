import "server-only"
import { APIError } from "better-auth/api"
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

// Client-side checks are bypassable, so re-validate profile photos here.
const DATA_IMAGE = /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/]+={0,2}$/
const MAX_IMAGE_CHARS = Math.ceil((1024 * 1024 * 4) / 3) + 64

function isValidImage(value: string) {
  if (value.length > MAX_IMAGE_CHARS) return false
  if (DATA_IMAGE.test(value)) return true

  // Google (and future providers) supply normal HTTPS avatars.
  if (/^https:\/\//i.test(value)) {
    try {
      return new URL(value).protocol === "https:"
    } catch {
      return false
    }
  }

  return false
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: process.env.BETTER_AUTH_URL
    ? [process.env.BETTER_AUTH_URL]
    : ["http://localhost:3000"],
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
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const image = (user as { image?: unknown }).image

          if (image === undefined || image === null || image === "") return

          if (typeof image !== "string" || !isValidImage(image)) {
            throw new APIError("BAD_REQUEST", {
              message: "Use a JPG, PNG or WebP image under 1 MB.",
            })
          }
        },
      },
    },
  },
})
