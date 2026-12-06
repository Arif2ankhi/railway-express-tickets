import type { Request, Response } from "express";
import adminService from "./admin.service.ts";

const getDashboardStats = async (_req: Request, res: Response) => {
  const stats = await adminService.loadDashboardStats();
  return res.json({ data: stats });
};

export default {
  getDashboardStats,
};
