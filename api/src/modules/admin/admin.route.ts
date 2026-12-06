import { Router } from "express";
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import adminController from "./admin.controller.ts";

export const adminRouter = Router();

adminRouter.get(
  "/stats",
  requireAuth,
  requireRole("operator", "admin"),
  adminController.getDashboardStats,
);
