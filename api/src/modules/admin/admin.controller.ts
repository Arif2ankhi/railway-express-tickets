import type { Request, Response } from "express";
import adminService from "./admin.service.ts";

const getDashboardSummary = async (_req: Request, res: Response) => {
  const summary = await adminService.loadDashboardSummary();
  return res.json({ data: summary });
};

export default {
  getDashboardSummary,
};
