import { Router } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

export const commentsRouter = Router();

const createSchema = z.object({
  incidentId: z.string().min(1).max(64),
  content: z.string().trim().min(1).max(1000),
});

commentsRouter.post("/", requireAuth, validateBody(createSchema), async (req, res) => {
  const { incidentId, content } = req.body as z.infer<typeof createSchema>;
  const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
  if (!incident) return res.status(404).json({ success: false, error: "Incident introuvable" });

  const comment = await prisma.comment.create({
    data: { incidentId, content, authorId: req.user!.id },
    include: { author: { select: { id: true, fullName: true, role: true } } },
  });

  // Notify incident reporter (if not the same author)
  if (incident.reportedById !== req.user!.id) {
    await prisma.notification.create({
      data: {
        userId: incident.reportedById,
        type: "COMMENT_ADDED",
        title: "Nouveau commentaire",
        message: `${req.user!.fullName} a commenté votre signalement.`,
        incidentId: incident.id,
      },
    });
  }
  res.status(201).json({ success: true, data: comment });
});

commentsRouter.delete("/:id", requireAuth, async (req, res) => {
  const target = await prisma.comment.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ success: false, error: "Commentaire introuvable" });
  const isPrivileged = req.user!.role === Role.ADMIN || req.user!.role === Role.SUPER_ADMIN;
  if (target.authorId !== req.user!.id && !isPrivileged) {
    return res.status(403).json({ success: false, error: "Accès refusé" });
  }
  await prisma.comment.delete({ where: { id: target.id } });
  res.json({ success: true, data: { id: target.id } });
});
