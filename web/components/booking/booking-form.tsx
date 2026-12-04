"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { formatBdt } from "@/lib/stations"
import { toastSuccess } from "@/lib/toast"

const MAX_TICKETS = 6

export function BookingForm({
  trainId,
  initialQuantity,
  defaultPassengerName,
  fare,
  seatsLeft,
}: {
  trainId: string
  initialQuantity: number
  defaultPassengerName: string
  fare: number
  seatsLeft: number
}) {
  const maxQuantity = Math.max(1, Math.min(MAX_TICKETS, seatsLeft))
  const soldOut = seatsLeft <= 0
  const router = useRouter()
  const [quantity, setQuantity] = useState(
    Math.min(Math.max(1, initialQuantity), maxQuantity)
  )
  const [passengerNames, setPassengerNames] = useState<string[]>(() =>
    Array.from(
      { length: Math.min(Math.max(1, initialQuantity), maxQuantity) },
      (_, index) => (index === 0 ? defaultPassengerName : "")
    )
  )
  const [errors, setErrors] = useState<Record<number, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [bookingId, setBookingId] = useState<string | null>(null)

  function changeQuantity(next: number) {
    const clamped = Math.min(Math.max(1, next), maxQuantity)
    setQuantity(clamped)
    setPassengerNames((names) => {
      if (clamped <= names.length) return names.slice(0, clamped)
      return [
        ...names,
        ...Array.from({ length: clamped - names.length }, () => ""),
      ]
    })
    setErrors({})
    setBookingId(null)
    setSubmitError(null)
  }

  function update(index: number, value: string) {
    setPassengerNames((names) =>
      names.map((name, position) => (position === index ? value : name))
    )
    setErrors((current) => ({ ...current, [index]: "" }))
    setBookingId(null)
    setSubmitError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: Record<number, string> = {}
    passengerNames.forEach((name, index) => {
      if (!name.trim()) nextErrors[index] = "Passenger name is required."
    })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return
    if (soldOut) return

    const payload = {
      trainId,
      quantity,
      passengerNames: passengerNames.map((name) => name.trim()),
    }

    setIsSubmitting(true)
    setSubmitError(null)
    setBookingId(null)

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = (await response.json().catch(() => null)) as {
        data?: { id?: string }
        error?: { message?: string }
      } | null

      if (!response.ok || !result?.data?.id) {
        setSubmitError(result?.error?.message ?? "Could not save the booking.")
        return
      }

      setBookingId(result.data.id)
      toastSuccess("Booking saved", `Booking ID: ${result.data.id}`)
      router.push(`/payment/${result.data.id}`)
    } catch {
      setSubmitError("Could not reach the booking service.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-navy-950">Ticket quantity</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} left on this route
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Remove a ticket"
            title="Remove a ticket"
            disabled={quantity <= 1}
            onClick={() => changeQuantity(quantity - 1)}
            className="flex size-9 items-center justify-center rounded-md border border-slate-300 bg-white text-navy-900 transition hover:border-signal-500 hover:text-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <span
            aria-live="polite"
            className="min-w-8 text-center text-xl font-semibold text-navy-950 tabular-nums"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Add a ticket"
            title="Add a ticket"
            disabled={quantity >= maxQuantity}
            onClick={() => changeQuantity(quantity + 1)}
            className="flex size-9 items-center justify-center rounded-md border border-slate-300 bg-white text-navy-900 transition hover:border-signal-500 hover:text-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-6">
        <FieldSet>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            {passengerNames.map((name, index) => (
              <Field key={index} data-invalid={Boolean(errors[index])}>
                <FieldLabel htmlFor={`passenger-${index}`}>
                  Passenger {index + 1} name
                  {index === 0 ? (
                    <span className="ml-1 font-normal text-slate-500">
                      (you)
                    </span>
                  ) : null}
                </FieldLabel>
                <Input
                  id={`passenger-${index}`}
                  name={`passenger-${index}`}
                  value={name}
                  autoComplete={index === 0 ? "name" : "off"}
                  placeholder="Full name as on ticket"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    update(index, event.target.value)
                  }
                />
                <FieldError>{errors[index]}</FieldError>
              </Field>
            ))}
          </FieldGroup>
        </FieldSet>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-slate-500">
            {soldOut
              ? "No seats left on this route."
              : "One name per passenger."}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Total{" "}
            <span className="font-semibold text-navy-950">
              {formatBdt((fare * quantity) / 100)}
            </span>
          </p>
        </div>
        <Button
          type="submit"
          disabled={soldOut || isSubmitting}
          className="h-10 rounded-lg bg-signal-500 px-5 text-sm font-semibold text-navy-950 hover:bg-signal-600"
        >
          {isSubmitting ? "Saving…" : "Save booking"}
        </Button>
      </div>

      {submitError ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </p>
      ) : null}

      {bookingId ? (
        <p
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          Booking saved. Your booking ID is{" "}
          <span className="font-mono font-semibold">{bookingId}</span>.
        </p>
      ) : null}
    </form>
  )
}
