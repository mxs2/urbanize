import { Router } from "express";
import { climaController } from "../controllers/climaController";
import { requireAuth } from "../middlewares/authMiddleware";

export const climaRoutes = Router();

climaRoutes.get("/", requireAuth, climaController.resumo);
