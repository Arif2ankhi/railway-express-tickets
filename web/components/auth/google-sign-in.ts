"use client"

import { authClient } from "@/lib/auth-client"

export async function googleSignIn(callbackURL = "/") {
  const { error } = await authClient.signIn.social({
    provider: "google",
    callbackURL,
  })

  return error?.message ?? null
}
