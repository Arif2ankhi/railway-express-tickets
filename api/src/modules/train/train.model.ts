import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Train {
  _id?: ObjectId;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  fare: {
    amountMinor: number;
    currency: "BDT";
  };
  capacity: 100;
  confirmedCount: number;
  // Better Auth user that owns this train. Operators can only manage their own.
  createdBy: ObjectId;
  updatedBy: ObjectId;
  createdAt: string;
  updatedAt: string;
}


export const trainCollection = db.collection<Train>('trains');
