import "server-only"
import { MongoClient } from "mongodb"

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient
}

const client =
  globalForMongo.mongoClient ??
  new MongoClient(process.env.BETTER_AUTH_DB_URI as string)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client
}

export const db = client.db("railwayDB")
export { client }
