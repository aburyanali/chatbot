import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "good-life-clinic-chatbot",
    timestamp: new Date().toISOString()
  });
});
