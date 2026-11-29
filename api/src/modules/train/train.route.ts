import { Router } from "express";
import trainControler from "./train.controler.ts";

export const trainRouter = Router();

trainRouter.get('/', trainControler.getAllTrains )