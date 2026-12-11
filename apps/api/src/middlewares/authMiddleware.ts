import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "catel-secret-dev";

export interface AuthRequest extends Request {
  usuarioId?: string;
  isAdmin?: boolean;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ erro: "Token não fornecido." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; isAdmin: boolean };
    req.usuarioId = payload.sub;
    req.isAdmin = payload.isAdmin;
    next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado." });
  }
}
