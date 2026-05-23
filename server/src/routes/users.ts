import { Router } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "../prisma.js";
import { requireAuth, checkRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { logSecurityEvent } from "../security-log.js";

export const usersRouter = Router();

// All routes here are SUPER_ADMIN-only.
usersRouter.use(requireAuth, checkRole([Role.SUPER_ADMIN]));

/** GET /api/users — list all users */
usersRouter.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, email: true, fullName: true, role: true,
      isActive: true, createdAt: true,
    },
  });
  res.json({ success: true, data: users });
});

/**
 * PATCH /api/users/:id/role
 * SUPER_ADMIN only. Allowed target roles: ADMIN, AUTORITE, CITIZEN.
 * - Cannot promote anyone to SUPER_ADMIN.
 * - Cannot change a SUPER_ADMIN's role (including own).
 */
const assignableRole = z.enum([Role.ADMIN, Role.AUTORITE, Role.CITIZEN]);
const roleSchema = z.object({ role: assignableRole });

usersRouter.patch("/:id/role", validateBody(roleSchema), async (req, res) => {
  const { id } = req.params;
  const { role } = req.body as z.infer<typeof roleSchema>;

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
  }
  if (target.role === Role.SUPER_ADMIN) {
    logSecurityEvent("ROLE_CHANGE_DENIED", { actor: req.user!.id, target: id, reason: "target is SUPER_ADMIN" });
    return res.status(403).json({
      success: false,
      error: "Le rôle d'un SUPER_ADMIN ne peut pas être modifié",
    });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, email: true, fullName: true, role: true, isActive: true },
  });
  logSecurityEvent("ROLE_CHANGED", { actor: req.user!.id, target: id, newRole: role });
  res.json({ success: true, data: updated });
});

/**
 * DELETE /api/users/:id
 * SUPER_ADMIN only.
 * - Cannot delete self.
 * - Cannot delete another SUPER_ADMIN.
 */
usersRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (id === req.user!.id) {
    return res.status(400).json({
      success: false,
      error: "Un SUPER_ADMIN ne peut pas se supprimer lui-même",
    });
  }
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
  }
  if (target.role === Role.SUPER_ADMIN) {
    logSecurityEvent("DELETE_DENIED", { actor: req.user!.id, target: id, reason: "target is SUPER_ADMIN" });
    return res.status(403).json({
      success: false,
      error: "Un SUPER_ADMIN ne peut pas être supprimé",
    });
  }

  await prisma.user.delete({ where: { id } });
  logSecurityEvent("USER_DELETED", { actor: req.user!.id, target: id, role: target.role });
  res.json({ success: true, data: { id } });
});

/**
 * PATCH /api/users/:id/active — soft-disable / re-enable
 * Same restrictions as delete.
 */
const activeSchema = z.object({ isActive: z.boolean() });
usersRouter.patch("/:id/active", validateBody(activeSchema), async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body as z.infer<typeof activeSchema>;

  if (id === req.user!.id && !isActive) {
    return res.status(400).json({
      success: false,
      error: "Un SUPER_ADMIN ne peut pas se désactiver lui-même",
    });
  }
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
  }
  if (target.role === Role.SUPER_ADMIN && !isActive) {
    return res.status(403).json({
      success: false,
      error: "Un SUPER_ADMIN ne peut pas être désactivé",
    });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, isActive: true },
  });
  res.json({ success: true, data: updated });
});
