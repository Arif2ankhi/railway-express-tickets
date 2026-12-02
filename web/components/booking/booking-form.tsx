"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toastSuccess } from "@/lib/toast"

export function BookingForm({
  trainId,
  quantity,
}: {
  trainId: string
  quantity: number
}) {
  const [passengerNames, setPassengerNames] = useState<string[]>(() =>
    Array.from({ length: quantity }, () => "")
  )
  const [errors, setErrors] = useState<Record<number, string>>({})

  function update(index: number, value: string) {
    setPassengerNames((names) =>
      names.map((name, position) => (position === index ? value : name))
    )
    setErrors((current) => ({ ...current, [index]: "" }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: Record<number, string> = {}
    passengerNames.forEach((name, index) => {
      if (!name.trim()) nextErrors[index] = "Passenger name is required."
    })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      trainId,
      quantity: passengerNames.length,
      passengerNames: passengerNames.map((name) => name.trim()),
    }

    // TODO: POST /api/v1/bookings when the booking API is ready.
    toastSuccess(
      "Passenger details captured",
      `${payload.quantity} passenger${payload.quantity === 1 ? "" : "s"} ready. Saving is not connected yet.`
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <FieldSet>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          {passengerNames.map((name, index) => (
            <Field key={index} data-invalid={Boolean(errors[index])}>
              <FieldLabel htmlFor={`passenger-${index}`}>
                Passenger {index + 1} name
              </FieldLabel>
              <Input
                id={`passenger-${index}`}
                name={`passenger-${index}`}
                value={name}
                autoComplete="name"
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

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          One name per passenger. Details are not saved yet.
        </p>
        <Button
          type="submit"
          className="h-10 rounded-lg bg-signal-500 px-5 text-sm font-semibold text-navy-950 hover:bg-signal-600"
        >
          Continue
        </Button>
      </div>
    </form>
  )
}
