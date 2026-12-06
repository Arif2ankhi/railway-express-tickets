import { Router } from "express";
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import adminController from "./admin.controller.ts";

export const adminRouter = Router();

adminRouter.get(
  "/summary",
  requireAuth,
  requireRole("operator", "admin"),
  adminController.getDashboardSummary,
);
