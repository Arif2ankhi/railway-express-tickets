import { ObjectId, type Filter } from "mongodb";
import type { AuthUser } from "../identity/auth.middleware.ts";
import { trainCollection, type Train } from "./train.model.ts";
import type { CreateTrainInput } from "./train.validation.ts";

export interface TrainFilters {
  origin?: string;
  destination?: string;
}

const partialMatch = (value: string) => {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return { $regex: escaped, $options: "i" };
};

const loadAllTrains = async (filters: TrainFilters = {}): Promise<Train[]> => {
  const query: Filter<Train> = {};

  const origin = filters.origin?.trim();
  const destination = filters.destination?.trim();

  if (origin) query.origin = partialMatch(origin);
  if (destination) query.destination = partialMatch(destination);

  const cursor = trainCollection.find(query).sort({ createdAt: -1 });
  return cursor.toArray();
};

const createTrain = async (input: CreateTrainInput, actor: AuthUser): Promise<Train> => {
  const now = new Date();
  const ownerId = new ObjectId(actor.id);

  const createdAt = now.toISOString();

  const train: Train = {
    ...input,
    fare: { amountMinor: input.fare.amountMinor, currency: "BDT" },
    timezone: "Asia/Dhaka",
    capacity: 100,
    confirmedCount: 0,
    createdBy: ownerId,
    updatedBy: ownerId,
    createdAt,
    updatedAt: createdAt,
  };

  const result = await trainCollection.insertOne(train);
  return { ...train, _id: result.insertedId };
};

// Admins manage every train; operators manage only the trains they created.
const canManageTrain = (train: Train, actor: AuthUser): boolean =>
  actor.role === "admin" || train.createdBy.toHexString() === actor.id;

export default {
  loadAllTrains,
  createTrain,
  canManageTrain,
};
