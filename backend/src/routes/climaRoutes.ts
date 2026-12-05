import { Router } from "express";
import { climaController } from "../controllers/climaController";
import { requireAuth } from "../middlewares/authMiddleware";
import { climaRateLimit } from "../middlewares/rateLimitMiddleware";

export const climaRoutes = Router();

climaRoutes.get("/", climaRateLimit, requireAuth, climaController.resumo);
