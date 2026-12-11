import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware.js";

export function adminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.isAdmin) {
    return res.status(403).json({ erro: "Acesso negado. Apenas administradores podem realizar esta ação." });
  }
  next();
}
