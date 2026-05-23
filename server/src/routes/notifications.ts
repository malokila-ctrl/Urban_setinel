import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

// GET /api/notifications — current user's notifications
notificationsRouter.get("/", async (req, res) => {
  const items = await prisma.notification.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const unread = items.filter((n) => !n.isRead).length;
  res.json({ success: true, data: { items, unread } });
});

// PATCH /api/notifications/:id/read
notificationsRouter.patch("/:id/read", async (req, res) => {
  const target = await prisma.notification.findUnique({ where: { id: req.params.id } });
  if (!target || target.userId !== req.user!.id) {
    return res.status(404).json({ success: false, error: "Notification introuvable" });
  }
  const updated = await prisma.notification.update({
    where: { id: target.id }, data: { isRead: true },
  });
  res.json({ success: true, data: updated });
});

// POST /api/notifications/read-all
notificationsRouter.post("/read-all", async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, isRead: false },
    data: { isRead: true },
  });
  res.json({ success: true, data: { ok: true } });
});
