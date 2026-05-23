import type { Request, Response, NextFunction } from "express";
import type { Role } from "@prisma/client";
import { verifyToken } from "../jwt.js";
import { prisma } from "../prisma.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: Role; fullName: string };
    }
  }
}

/**
 * Verifies the Authorization: Bearer <jwt> header, loads the user from
 * the DB (so a deleted/disabled user is rejected immediately), and
 * attaches it to req.user.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, error: "Token manquant" });
    }
    const token = header.slice("Bearer ".length).trim();

    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, fullName: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: "Utilisateur invalide ou désactivé" });
    }

    req.user = { id: user.id, email: user.email, role: user.role, fullName: user.fullName };
    next();
  } catch {
    return res.status(401).json({ success: false, error: "Token invalide ou expiré" });
  }
}

/**
 * Generic role guard. Usage: router.get("/x", requireAuth, checkRole(["ADMIN"]), handler)
 */
export function checkRole(allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Non authentifié" });
    }
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: "Accès refusé" });
    }
    next();
  };
}
