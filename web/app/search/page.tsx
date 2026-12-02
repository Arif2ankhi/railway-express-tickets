import type { Metadata } from "next"
import { SearchPanel } from "@/components/search/search-panel"

export const metadata: Metadata = {
  title: "Search trains | RailConnect",
  description: "Search train schedules and fares across the network.",
}

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const passengers = Number(first(params.passengers))

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-slate-100">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <SearchPanel
          initial={{
            from: first(params.from),
            to: first(params.to),
            date: first(params.date),
            passengers: Number.isInteger(passengers) ? passengers : undefined,
          }}
        />
      </div>
    </main>
  )
}
