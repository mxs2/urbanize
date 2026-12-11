import fs from "fs/promises";
import sharp from "sharp";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";

/**
 * Reescreve a foto recebida sem metadados (EXIF: GPS, modelo do celular, data).
 * A orientação é aplicada aos pixels antes, para a foto não girar. Roda antes da triagem,
 * então o Google Vision também recebe a foto já limpa (RS15, RS34).
 */
export const stripImageMetadata = async (req: Request, _res: Response, next: NextFunction) => {
  const file = req.file;
  if (!file) return next();

  try {
    // `sharp` não copia metadados para a saída, a menos que se peça `withMetadata`.
    const clean = await sharp(file.path, { animated: true }).rotate().toBuffer();
    await fs.writeFile(file.path, clean);
    file.size = clean.length;
    next();
  } catch {
    // Arquivo que não decodifica como imagem não fica no disco.
    await fs.unlink(file.path).catch(() => undefined);
    next(new AppError("Imagem inválida ou corrompida.", 400, "INVALID_FILE_TYPE"));
  }
};
