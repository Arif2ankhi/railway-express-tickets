"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Camera, Loader2, User } from "lucide-react"
import { FormField } from "@/components/auth/form-field"
import { GoogleButton } from "@/components/auth/google-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { toastError, toastSuccess } from "@/lib/toast"

const MAX_IMAGE_BYTES = 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

export function SignUpForm({
  next,
  googleEnabled = false,
}: {
  next?: string
  googleEnabled?: boolean
}) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Choose a JPG, PNG or WebP image.")
      event.target.value = ""
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("Use an image smaller than 1 MB.")
      event.target.value = ""
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setImage(typeof reader.result === "string" ? reader.result : null)
      setImageError(null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()

    const { error } = await authClient.signUp.email({
      name,
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      image: image ?? undefined,
    })

    if (error) {
      setPending(false)
      toastError(
        "Couldn't create your account",
        error.message ?? "Please try again."
      )
      return
    }

    toastSuccess("Account created", `Welcome aboard, ${name}.`)
    router.push(next ?? "/dashboard")
  }

  return (
    <div className="space-y-6">
      {googleEnabled ? (
        <>
          <GoogleButton disabled={pending} callbackURL={next ?? "/dashboard"} />

          <div className="flex items-center gap-3 text-[11px] font-medium tracking-wide text-navy-400 uppercase">
            <span className="h-px flex-1 bg-navy-600/20" />
            or sign up with email
            <span className="h-px flex-1 bg-navy-600/20" />
          </div>
        </>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Full name" htmlFor="name">
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            required
            maxLength={80}
          />
        </FormField>

        <FormField label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          hint="Use at least 8 characters."
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            required
            minLength={8}
            maxLength={128}
          />
        </FormField>

        <FormField
          label="Profile photo"
          htmlFor="image"
          hint="Optional. JPG, PNG or WebP up to 1 MB."
          error={imageError ?? undefined}
        >
          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-navy-900">
              {image ? (
                <Image
                  src={image}
                  alt="Profile preview"
                  width={56}
                  height={56}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                <User aria-hidden="true" className="size-6 text-navy-300" />
              )}
            </span>

            <input
              ref={fileInputRef}
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="sr-only"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-navy-600/25 bg-white px-3 text-sm font-medium text-navy-800 transition hover:border-navy-600/45 hover:bg-navy-900/5 focus-visible:ring-4 focus-visible:ring-signal-500/25 focus-visible:outline-none"
            >
              <Camera aria-hidden="true" className="size-4" />
              {image ? "Change photo" : "Upload photo"}
            </button>

            {image ? (
              <button
                type="button"
                onClick={() => {
                  setImage(null)
                  setImageError(null)
                  if (fileInputRef.current) fileInputRef.current.value = ""
                }}
                className="text-xs font-medium text-navy-400 transition hover:text-navy-600"
              >
                Remove
              </button>
            ) : null}
          </div>
        </FormField>

        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-xl bg-signal-500 text-base font-semibold text-navy-950 hover:bg-signal-600 focus-visible:ring-signal-500/40"
        >
          {pending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <p className="text-center text-xs leading-relaxed text-navy-400">
        By creating an account you agree to our{" "}
        <a href="#" className="font-medium text-navy-600 hover:text-navy-800">
          Terms
        </a>{" "}
        and{" "}
        <a href="#" className="font-medium text-navy-600 hover:text-navy-800">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  )
}
