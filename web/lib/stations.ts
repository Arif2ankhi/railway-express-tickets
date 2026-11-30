export type Station = {
  /** Three-letter station code shown in mono type */
  code: string
  name: string
  city: string
  /** Approximate rail distance from Dhaka (km), used for the mock fare estimate */
  distanceFromDhaka: number
}

/** Static mock data for the homepage search form. No API involved. */
export const STATIONS: Station[] = [
  { code: "Dhk", name: "Dhaka", city: "Dhaka", distanceFromDhaka: 0 },
  {
    code: "Ctg",
    name: "Chattogram",
    city: "Chattogram",
    distanceFromDhaka: 320,
  },
  { code: "Syl", name: "Sylhet", city: "Sylhet", distanceFromDhaka: 307 },
  { code: "Cml", name: "Cumilla", city: "Cumilla", distanceFromDhaka: 137 },
  { code: "Fni", name: "Feni", city: "Feni", distanceFromDhaka: 270 },
  {
    code: "Czb",
    name: "Cox's Bazar",
    city: "Cox's Bazar",
    distanceFromDhaka: 420,
  },
  {
    code: "Mym",
    name: "Mymensingh",
    city: "Mymensingh",
    distanceFromDhaka: 120,
  },
  { code: "Bgr", name: "Bogura", city: "Bogura", distanceFromDhaka: 280 },
  { code: "Raj", name: "Rajshahi", city: "Rajshahi", distanceFromDhaka: 343 },
  { code: "Khl", name: "Khulna", city: "Khulna", distanceFromDhaka: 447 },
  { code: "Jsr", name: "Jashore", city: "Jashore", distanceFromDhaka: 396 },
  { code: "Rgp", name: "Rangpur", city: "Rangpur", distanceFromDhaka: 430 },
  { code: "Ptp", name: "Parbatipur", city: "Dinajpur", distanceFromDhaka: 400 },
]

export const stationLabel = (station: Station) =>
  `${station.name} (${station.code})`

/**
 * Mock economy-class fare estimate in BDT. Routes are modelled as running
 * through Dhaka, so the two legs add up. Replace with API pricing later.
 */
export function estimateFare(from: Station, to: Station) {
  const km = from.distanceFromDhaka + to.distanceFromDhaka
  return Math.max(150, Math.round((km * 1.45) / 10) * 10)
}

export const formatBdt = (amount: number) => `৳ ${amount}`
