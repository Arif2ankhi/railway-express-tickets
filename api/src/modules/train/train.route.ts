import { Router } from "express";
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.getAllTrains);

trainRouter.post(
  "/",
  requireAuth,
  requireRole("operator", "admin"),
  trainController.createTrain,
);
