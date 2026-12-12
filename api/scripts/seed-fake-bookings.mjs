/**
 * Seeds 72 fake bookings into railwayDB.bookings.
 * - Re-runnable: removes only bookings whose providerTransactionId starts with txn_fake_.
 * - CONFIRMED bookings increment trains.confirmedCount (capped by capacity).
 * - PENDING_PAYMENT / PAID_UNCONFIRMED do not touch the seat counter.
 *
 * Usage: node scripts/seed-fake-bookings.mjs
 */
import "dotenv/config"
import { randomUUID } from "node:crypto"
import { MongoClient } from "mongodb"

const TOTAL = 72
const STATUS_CYCLE = [
  "CONFIRMED",
  "CONFIRMED",
  "PENDING_PAYMENT",
  "PAID_UNCONFIRMED",
]

const FIRST_NAMES = [
  "Ayesha", "Rahim", "Fatima", "Karim", "Nusrat", "Tanvir", "Sadia", "Imran",
  "Mim", "Rafiq", "Sumaiya", "Hasan", "Jannat", "Shakib", "Mehedi", "Anika",
  "Rita", "Farhan", "Tania", "Arif", "Lima", "Nabil", "Rumana", "Sabbir",
]
const LAST_NAMES = [
  "Akter", "Hossain", "Islam", "Chowdhury", "Rahman", "Khan", "Sarkar",
  "Mia", "Das", "Begum", "Ahmed", "Siddique", "Roy", "Talukder",
]

const client = new MongoClient(
  `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nsvzy.mongodb.net/`
)

await client.connect()
const db = client.db("railwayDB")

const trains = await db.collection("trains").find({}).toArray()
const users = await db
  .collection("user")
  .find({ role: "passenger" }, { projection: { _id: 1, name: 1 } })
  .toArray()

if (trains.length === 0) throw new Error("No trains found — create trains first.")
if (users.length === 0) throw new Error("No passenger users found.")

// Clean previous seed run so the script is idempotent.
const removed = await db
  .collection("bookings")
  .deleteMany({ providerTransactionId: { $regex: "^txn_fake_" } })

const remainingSeats = new Map(
  trains.map((train) => [String(train._id), train.capacity - (train.confirmedCount ?? 0)])
)
const increments = new Map()

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const pad = (value) => String(value).padStart(2, "0")
const iso = (date) => date.toISOString()

function randomName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
}

function daysAgo(days, hour, minute) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, minute, 0, 0)
  return date
}

const bookings = []

for (let index = 0; index < TOTAL; index += 1) {
  const train = pick(trains)
  const trainId = String(train._id)
  const quantity = 1 + Math.floor(Math.random() * 3)
  const created = daysAgo(index % 45, 6 + (index % 14), (index * 7) % 60)

  let status = STATUS_CYCLE[index % STATUS_CYCLE.length]

  // Never confirm more seats than the train has left.
  if (status === "CONFIRMED") {
    const left = remainingSeats.get(trainId) ?? 0
    if (left < quantity) {
      status = "PAID_UNCONFIRMED"
    } else {
      remainingSeats.set(trainId, left - quantity)
      increments.set(trainId, (increments.get(trainId) ?? 0) + quantity)
    }
  }

  const user = pick(users)
  const amountMinor = train.fare.amountMinor * quantity
  const paid = status !== "PENDING_PAYMENT"
  const succeededAt = paid
    ? iso(new Date(created.getTime() + (5 + (index % 20)) * 60 * 1000))
    : null

  bookings.push({
    userId: String(user._id),
    trainId: train._id,
    providerTransactionId: `txn_fake_${randomUUID()}`,
    status,
    quantity,
    tickets: Array.from({ length: quantity }, () => ({
      passengerName: randomName(),
    })),
    totalPaid: paid ? { amountMinor, currency: "BDT" } : null,
    bookingReference:
      status === "CONFIRMED"
        ? `RE${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`
        : null,
    paymentSucceededAt: succeededAt,
    confirmedAt: status === "CONFIRMED" ? succeededAt : null,
    refundNotice: null,
    createdAt: iso(created),
    updatedAt: succeededAt ?? iso(created),
  })
}

await db.collection("bookings").insertMany(bookings)

if (increments.size > 0) {
  await db.collection("trains").bulkWrite(
    [...increments.entries()].map(([trainId, by]) => ({
      updateOne: {
        filter: { _id: trains.find((train) => String(train._id) === trainId)._id },
        update: { $inc: { confirmedCount: by } },
      },
    }))
  )
}

const counts = bookings.reduce((acc, booking) => {
  acc[booking.status] = (acc[booking.status] ?? 0) + 1
  return acc
}, {})

console.log(`Removed previous fake bookings: ${removed.deletedCount}`)
console.log(`Inserted bookings: ${bookings.length}`)
console.log(`By status: ${JSON.stringify(counts)}`)
console.log(
  `Seats confirmed: ${[...increments.values()].reduce((sum, value) => sum + value, 0)} across ${increments.size} trains`
)

await client.close()
