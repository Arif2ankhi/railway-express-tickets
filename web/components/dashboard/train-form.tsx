"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { TrainFront } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toastError, toastSuccess } from "@/lib/toast"

type TrainFormValues = {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: string
}

type TrainFormErrors = Partial<Record<keyof TrainFormValues, string>>

const emptyValues: TrainFormValues = {
  name: "",
  number: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fare: "",
}

const fieldLabels: Record<keyof TrainFormValues, string> = {
  name: "Train name",
  number: "Train number",
  origin: "Origin station",
  destination: "Destination station",
  departureTime: "Departure time",
  arrivalTime: "Arrival time",
  fare: "Fare (BDT)",
}

function validate(values: TrainFormValues): TrainFormErrors {
  const errors: TrainFormErrors = {}

  for (const key of Object.keys(fieldLabels) as Array<keyof TrainFormValues>) {
    if (!values[key].trim()) {
      errors[key] = `${fieldLabels[key]} is required.`
    }
  }

  if (
    values.origin.trim() &&
    values.destination.trim() &&
    values.origin.trim().toLowerCase() ===
      values.destination.trim().toLowerCase()
  ) {
    errors.destination = "Destination must differ from the origin."
  }

  if (values.fare.trim()) {
    const fare = Number(values.fare)
    if (!Number.isFinite(fare) || fare <= 0) {
      errors.fare = "Fare must be a positive amount."
    }
  }

  return errors
}

export function TrainForm() {
  const router = useRouter()
  const [values, setValues] = useState<TrainFormValues>(emptyValues)
  const [errors, setErrors] = useState<TrainFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function update<K extends keyof TrainFormValues>(
    key: K,
    value: TrainFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    const name = values.name.trim()
    const number = values.number.trim()

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/trains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          number,
          origin: values.origin.trim(),
          destination: values.destination.trim(),
          departureTime: values.departureTime,
          arrivalTime: values.arrivalTime,
          fare: {
            amountMinor: Math.round(Number(values.fare) * 100),
            currency: "BDT",
          },
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        error?: { message?: string }
      } | null

      if (!response.ok) {
        toastError(
          "Could not create train",
          payload?.error?.message ?? "Please try again."
        )
        return
      }

      toastSuccess("Train created", `${name} (${number}) was saved.`)
      setValues(emptyValues)
      router.push("/dashboard/trains")
      router.refresh()
    } catch {
      toastError("Could not create train", "The API is unreachable.")
    } finally {
      setIsSubmitting(false)
    }
  }

  function fieldProps(key: keyof TrainFormValues) {
    return {
      id: key,
      name: key,
      value: values[key],
      "aria-invalid": Boolean(errors[key]),
      onChange: (event: ChangeEvent<HTMLInputElement>) =>
        update(key, event.target.value),
    }
  }

  return (
    <Card className="max-w-3xl bg-white text-navy-950 ring-navy-900/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <TrainFront aria-hidden="true" className="size-5 text-signal-600" />
          New train
        </CardTitle>
        <CardDescription>
          Enter the schedule and fare for a new train. Capacity is fixed at 100
          and managed by the server.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form noValidate onSubmit={handleSubmit}>
          <FieldSet>
            <FieldGroup className="grid gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="name">Train name</FieldLabel>
                <Input
                  {...fieldProps("name")}
                  placeholder="Dhaka Express"
                  autoComplete="off"
                />
                <FieldError>{errors.name}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.number)}>
                <FieldLabel htmlFor="number">Train number</FieldLabel>
                <Input
                  {...fieldProps("number")}
                  placeholder="EX-101"
                  autoComplete="off"
                />
                <FieldError>{errors.number}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.origin)}>
                <FieldLabel htmlFor="origin">Origin station</FieldLabel>
                <Input
                  {...fieldProps("origin")}
                  placeholder="Dhaka"
                  autoComplete="off"
                />
                <FieldError>{errors.origin}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.destination)}>
                <FieldLabel htmlFor="destination">
                  Destination station
                </FieldLabel>
                <Input
                  {...fieldProps("destination")}
                  placeholder="Chattogram"
                  autoComplete="off"
                />
                <FieldError>{errors.destination}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.departureTime)}>
                <FieldLabel htmlFor="departureTime">Departure time</FieldLabel>
                <Input {...fieldProps("departureTime")} type="time" />
                <FieldError>{errors.departureTime}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.arrivalTime)}>
                <FieldLabel htmlFor="arrivalTime">Arrival time</FieldLabel>
                <Input {...fieldProps("arrivalTime")} type="time" />
                <FieldError>{errors.arrivalTime}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.fare)}>
                <FieldLabel htmlFor="fare">Fare (BDT)</FieldLabel>
                <Input
                  {...fieldProps("fare")}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  placeholder="850"
                />
                <FieldDescription>
                  Fixed fare per ticket in Bangladeshi Taka.
                </FieldDescription>
                <FieldError>{errors.fare}</FieldError>
              </Field>
            </FieldGroup>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                disabled={isSubmitting}
                onClick={() => {
                  setValues(emptyValues)
                  setErrors({})
                }}
              >
                Reset
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating…" : "Create train"}
              </Button>
            </div>
          </FieldSet>
        </form>
      </CardContent>
    </Card>
  )
}
