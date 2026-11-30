import { Router } from "express";
import trainControler from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get('/', trainControler.getAllTrains )