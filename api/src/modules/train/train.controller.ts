import type { Request, Response } from "express";
import trainService from "./train.service.ts";
import { validateCreateTrain } from "./train.validation.ts";

const getAllTrains = async (_req: Request, res: Response) => {
  const trains = await trainService.loadAllTrains();
  res.send({ data: trains });
};

const createTrain = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required." } });
  }

  const parsed = validateCreateTrain(req.body);
  if (!parsed.ok) {
    return res.status(parsed.status).json({ error: { code: parsed.code, message: parsed.message } });
  }

  const train = await trainService.createTrain(parsed.value, req.user);
  return res.status(201).json({ data: train });
};

export default {
  getAllTrains,
  createTrain,
};
