const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export type TrainSummary = {
  _id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: string }
  capacity: number
  confirmedCount: number
  createdAt: string
  updatedAt: string
}

export async function getTrains(): Promise<TrainSummary[]> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/trains`, {
      cache: "no-store",
    })

    if (!response.ok) return []

    const payload = (await response.json()) as { data?: TrainSummary[] }
    return payload.data ?? []
  } catch {
    return []
  }
}
