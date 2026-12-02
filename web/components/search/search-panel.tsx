"use client"

import { useState, type FormEvent } from "react"
import {
  ArrowLeftRight,
  ChevronDown,
  Minus,
  Plus,
  TrainFront,
} from "lucide-react"
import { STATIONS } from "@/lib/stations"
import type { TrainSummary } from "@/lib/trains"
import { cn } from "@/lib/utils"

const fieldLabelClassName = "text-xs font-medium text-slate-500"
const fieldValueClassName =
  "mt-1.5 w-full appearance-none border-0 bg-transparent p-0 text-lg font-semibold text-navy-950 outline-none"

const pad = (value: number) => String(value).padStart(2, "0")
const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function SearchPanel({
  initial,
}: {
  initial?: { from?: string; to?: string; date?: string; passengers?: number }
}) {
  const stationName = (code?: string) =>
    STATIONS.find((station) => station.code === code)?.name

  const initialFrom = stationName(initial?.from) ?? "Dhaka"
  const initialTo = stationName(initial?.to) ?? "Chattogram"
  const initialDate =
    initial?.date && /^\d{4}-\d{2}-\d{2}$/.test(initial.date)
      ? initial.date
      : ""
  const initialPassengers =
    initial?.passengers && initial.passengers >= 1 && initial.passengers <= 6
      ? initial.passengers
      : 1

  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [date, setDate] = useState(initialDate)
  const [passengers, setPassengers] = useState(initialPassengers)
  const [isLoading, setIsLoading] = useState(false)
  const [trainCount, setTrainCount] = useState<number | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const fromName = from
  const toName = to

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setIsLoading(true)
    setTrainCount(null)
    setLoadError(null)

    try {
      const params = new URLSearchParams()
      const origin = from.trim()
      const destination = to.trim()
      if (origin) params.set("origin", origin)
      if (destination) params.set("destination", destination)
      if (date) params.set("departureDate", date)
      params.set("passengers", String(passengers))
      const response = await fetch(`/api/trains?${params.toString()}`, {
        cache: "no-store",
      })
      const payload = (await response.json().catch(() => null)) as {
        data?: TrainSummary[]
        error?: { message?: string }
      } | null

      if (!response.ok) {
        setLoadError(payload?.error?.message ?? "Could not load trains.")
        return
      }

      setTrainCount(payload?.data?.length ?? 0)
    } catch {
      setLoadError("Could not reach the train service.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_45px_-35px_rgba(3,10,22,0.55)]">
      <header className="flex flex-col gap-1 border-b border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-navy-950">
          <TrainFront aria-hidden="true" className="size-4 text-signal-600" />
          Find your train
        </p>
        <p className="text-xs text-slate-500">
          Search as a guest. No sign-in needed.
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 bg-slate-50 px-5 py-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.15fr)_auto_minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(0,0.8fr)] lg:items-end lg:gap-4">
          <label htmlFor="search-from" className="relative block">
            <span className={fieldLabelClassName}>From station</span>
            <input
              id="search-from"
              name="from"
              type="text"
              list="station-options"
              autoComplete="off"
              placeholder="Dhaka"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className={cn(fieldValueClassName, "pr-6")}
            />
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-1 size-4 text-slate-400"
            />
          </label>

          <div className="flex justify-center lg:pb-0.5">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap origin and destination"
              title="Swap origin and destination"
              className="flex size-10 items-center justify-center rounded-md border border-slate-300 bg-white text-navy-900 shadow-sm transition hover:border-signal-500 hover:text-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/30 focus-visible:outline-none"
            >
              <ArrowLeftRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          <label htmlFor="search-to" className="relative block">
            <span className={fieldLabelClassName}>To station</span>
            <input
              id="search-to"
              name="to"
              type="text"
              list="station-options"
              autoComplete="off"
              placeholder="Chattogram"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className={cn(fieldValueClassName, "pr-6")}
            />
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-1 size-4 text-slate-400"
            />
          </label>

          <datalist id="station-options">
            {STATIONS.map((station) => (
              <option key={station.code} value={station.name} />
            ))}
          </datalist>

          <label htmlFor="search-date" className="block">
            <span className={fieldLabelClassName}>Departure date</span>
            <input
              id="search-date"
              name="date"
              type="date"
              value={date}
              min={today()}
              onChange={(event) => setDate(event.target.value)}
              className={cn(
                fieldValueClassName,
                "cursor-pointer [color-scheme:light]"
              )}
            />
          </label>

          <div>
            <span className={fieldLabelClassName}>Passengers</span>
            <div className="mt-1.5 flex items-center gap-3">
              <button
                type="button"
                aria-label="Remove a passenger"
                title="Remove a passenger"
                disabled={passengers <= 1}
                onClick={() => setPassengers((count) => Math.max(1, count - 1))}
                className="flex size-8 items-center justify-center rounded-md border border-slate-300 bg-white text-navy-900 transition hover:border-signal-500 hover:text-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
              >
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <span
                aria-live="polite"
                className="min-w-6 text-center text-lg font-semibold text-navy-950 tabular-nums"
              >
                {passengers}
              </span>
              <button
                type="button"
                aria-label="Add a passenger"
                title="Add a passenger"
                disabled={passengers >= 6}
                onClick={() => setPassengers((count) => Math.min(6, count + 1))}
                className="flex size-8 items-center justify-center rounded-md border border-slate-300 bg-white text-navy-900 transition hover:border-signal-500 hover:text-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-950">
              <span
                aria-hidden="true"
                className="size-2 rounded-full border-2 border-navy-900"
              />
              {fromName}
            </span>
            <span
              aria-hidden="true"
              className="h-px min-w-8 flex-1 border-t border-dashed border-slate-300"
            />
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-950">
              <span
                aria-hidden="true"
                className="size-2 rounded-full border-2 border-signal-600"
              />
              {toName}
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-signal-500 px-6 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-3 focus-visible:ring-signal-500/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? "Searching…" : "Search trains"}
          </button>
        </div>
      </form>

      {isLoading || loadError || trainCount !== null ? (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-slate-200 px-5 py-4"
        >
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading trains…</p>
          ) : null}
          {loadError ? (
            <p className="text-sm text-red-600">{loadError}</p>
          ) : null}
          {trainCount !== null ? (
            <p className="flex items-baseline gap-2 text-sm text-slate-600">
              <span className="text-2xl font-semibold text-navy-950 tabular-nums">
                {trainCount}
              </span>
              train{trainCount === 1 ? "" : "s"} available
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
