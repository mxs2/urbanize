import { Request, Response } from "express";
import { climaService } from "../services/climaService";
import { asyncHandler } from "../utils/asyncHandler";

export const climaController = {
  resumo: asyncHandler(async (_req: Request, res: Response) => {
    const data = await climaService.resumo();
    res.json({ success: true, data });
  }),
};
