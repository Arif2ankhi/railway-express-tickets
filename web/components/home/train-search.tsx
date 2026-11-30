"use client"

import { useState, type FormEvent } from "react"
import { ArrowLeftRight, ChevronDown, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { STATIONS, estimateFare, formatBdt, stationLabel } from "@/lib/stations"
import { cn } from "@/lib/utils"

const fieldClassName =
  "mt-2 w-full appearance-none rounded-xl border border-navy-600/25 bg-white px-3.5 py-3 pr-10 text-base font-medium text-navy-900 shadow-sm transition outline-none hover:border-navy-600/45 focus:border-signal-500 focus:ring-4 focus:ring-signal-500/20"

const labelClassName = "text-xs font-medium text-navy-600"

const pad = (value: number) => String(value).padStart(2, "0")

const toDateInputValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

function formatDateInput(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  if (!year || !month || !day) return value
  return new Date(year, month - 1, day).toLocaleDateString("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

type Status = { tone: "info" | "error"; message: string }

export function TrainSearch() {
  const [from, setFrom] = useState("Dhk")
  const [to, setTo] = useState("Ctg")
  const [date, setDate] = useState("")
  const [turns, setTurns] = useState(0)
  const [status, setStatus] = useState<Status | null>(null)

  const today = toDateInputValue(new Date())

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setTurns((count) => count + 1)
    setStatus(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const fromStation = STATIONS.find((station) => station.code === from)
    const toStation = STATIONS.find((station) => station.code === to)

    if (from === to) {
      setStatus({ tone: "error", message: "Choose two different stations." })
      return
    }

    if (!fromStation || !toStation || !date) return

    setStatus({
      tone: "info",
      message: `Searching trains from ${fromStation.name} to ${toStation.name} on ${formatDateInput(date)} — fares from ${formatBdt(estimateFare(fromStation, toStation))}.`,
    })
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="relative rounded-3xl bg-white shadow-[0_30px_70px_-30px_rgba(3,10,22,0.9)]"
      >
        <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-end lg:gap-4">
          <label className="relative block" htmlFor="search-from">
            <span className={labelClassName}>From</span>
            <select
              id="search-from"
              name="from"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value)
                setStatus(null)
              }}
              className={fieldClassName}
            >
              {STATIONS.map((station) => (
                <option key={station.code} value={station.code}>
                  {stationLabel(station)}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 bottom-3.5 size-4 text-navy-400"
            />
          </label>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap origin and destination"
              title="Swap origin and destination"
              className="flex size-10 items-center justify-center rounded-full border border-navy-600/25 bg-navy-900 text-white shadow-sm transition hover:border-signal-500 hover:bg-signal-500 hover:text-navy-950 focus-visible:ring-4 focus-visible:ring-signal-500/40 focus-visible:outline-none"
            >
              <ArrowLeftRight
                aria-hidden="true"
                className="size-4 transition-transform duration-500 ease-out"
                style={{ transform: `rotate(${turns * 180}deg)` }}
              />
            </button>
          </div>

          <label className="relative block" htmlFor="search-to">
            <span className={labelClassName}>To</span>
            <select
              id="search-to"
              name="to"
              value={to}
              onChange={(event) => {
                setTo(event.target.value)
                setStatus(null)
              }}
              className={fieldClassName}
            >
              {STATIONS.map((station) => (
                <option key={station.code} value={station.code}>
                  {stationLabel(station)}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 bottom-3.5 size-4 text-navy-400"
            />
          </label>
        </div>

        <div aria-hidden="true" className="relative">
          <div className="border-t border-dashed border-navy-600/35" />
          <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-navy-900" />
          <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-navy-900" />
        </div>

        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <label
            className="relative block w-full sm:max-w-[13.5rem]"
            htmlFor="search-date"
          >
            <span className={labelClassName}>Journey date</span>
            <input
              id="search-date"
              name="date"
              type="date"
              required
              value={date}
              min={today}
              suppressHydrationWarning
              onChange={(event) => {
                setDate(event.target.value)
                setStatus(null)
              }}
              className={cn(fieldClassName, "[color-scheme:light]")}
            />
          </label>

          <Button
            type="submit"
            className="h-12 w-full rounded-xl bg-signal-500 px-6 text-base font-semibold text-navy-950 hover:bg-signal-600 focus-visible:ring-signal-500/40 sm:w-auto"
          >
            <Search aria-hidden="true" />
            Search Trains
          </Button>
        </div>
      </form>

      <p
        role="status"
        aria-live="polite"
        className={cn(
          "mt-3 min-h-5 text-sm",
          status?.tone === "error" ? "text-signal-500" : "text-navy-300"
        )}
      >
        {status?.message}
      </p>
    </div>
  )
}
