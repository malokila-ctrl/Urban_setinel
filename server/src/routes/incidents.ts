import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { z } from "zod";
import { IncidentType, Severity, IncidentStatus, Role } from "@prisma/client";
import { prisma } from "../prisma.js";
import { requireAuth, checkRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { logSecurityEvent } from "../security-log.js";

export const incidentsRouter = Router();

// ---- Multer (upload local) ---------------------------------------------------
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 8);
    const safe = `inc-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safe);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype);
    if (!ok) return cb(null as unknown as null, false);
    cb(null, true);
  },
});

// ---- Schemas ----------------------------------------------------------------
const createSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(5).max(2000),
  type: z.nativeEnum(IncidentType),
  severity: z.nativeEnum(Severity),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  address: z.string().trim().max(255).optional(),
  categoryId: z.string().trim().max(64).optional(),
});

const updateSchema = createSchema.partial();
const statusSchema = z.object({ status: z.nativeEnum(IncidentStatus) });

// ---- GET /api/incidents (public) --------------------------------------------
incidentsRouter.get("/", async (req, res) => {
  const { status, type, q } = req.query as Record<string, string | undefined>;
  const where: Record<string, unknown> = {};
  if (status && status in IncidentStatus) where.status = status;
  if (type && type in IncidentType) where.type = type;
  if (q) where.OR = [
    { title: { contains: q } },
    { description: { contains: q } },
    { address: { contains: q } },
  ];

  const incidents = await prisma.incident.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      reportedBy: { select: { id: true, fullName: true, role: true } },
      category: true,
      _count: { select: { comments: true } },
    },
    take: 200,
  });
  res.json({ success: true, data: incidents });
});

// ---- GET /api/incidents/:id -------------------------------------------------
incidentsRouter.get("/:id", async (req, res) => {
  const incident = await prisma.incident.findUnique({
    where: { id: req.params.id },
    include: {
      reportedBy: { select: { id: true, fullName: true, role: true } },
      category: true,
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { id: true, fullName: true, role: true } } },
      },
    },
  });
  if (!incident) return res.status(404).json({ success: false, error: "Incident introuvable" });
  res.json({ success: true, data: incident });
});

// ---- POST /api/incidents (auth, with image upload) --------------------------
incidentsRouter.post(
  "/",
  requireAuth,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const parsed = createSchema.parse(req.body);
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const incident = await prisma.incident.create({
        data: { ...parsed, imageUrl, reportedById: req.user!.id },
      });
      logSecurityEvent("INCIDENT_CREATED", { userId: req.user!.id, incidentId: incident.id });

      // Notify all ADMIN + AUTORITE
      const officials = await prisma.user.findMany({
        where: { role: { in: [Role.ADMIN, Role.AUTORITE, Role.SUPER_ADMIN] }, isActive: true },
        select: { id: true },
      });
      if (officials.length) {
        await prisma.notification.createMany({
          data: officials.map((o) => ({
            userId: o.id,
            type: "INCIDENT_CREATED" as const,
            title: "Nouvel incident signalé",
            message: `${incident.title} — ${incident.address ?? "localisation GPS"}`,
            incidentId: incident.id,
          })),
        });
      }
      res.status(201).json({ success: true, data: incident });
    } catch (e) {
      next(e);
    }
  },
);

// ---- PUT /api/incidents/:id (auth — owner OR ADMIN/SUPER_ADMIN) -------------
incidentsRouter.put("/:id", requireAuth, validateBody(updateSchema), async (req, res) => {
  const target = await prisma.incident.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ success: false, error: "Incident introuvable" });
  const isPrivileged = req.user!.role === Role.ADMIN || req.user!.role === Role.SUPER_ADMIN;
  if (target.reportedById !== req.user!.id && !isPrivileged) {
    return res.status(403).json({ success: false, error: "Accès refusé" });
  }
  const updated = await prisma.incident.update({ where: { id: target.id }, data: req.body });
  res.json({ success: true, data: updated });
});

// ---- PATCH /api/incidents/:id/status (ADMIN, AUTORITE, SUPER_ADMIN) --------
incidentsRouter.patch(
  "/:id/status",
  requireAuth,
  checkRole([Role.ADMIN, Role.AUTORITE, Role.SUPER_ADMIN]),
  validateBody(statusSchema),
  async (req, res) => {
    const { status } = req.body as z.infer<typeof statusSchema>;
    const target = await prisma.incident.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ success: false, error: "Incident introuvable" });
    const updated = await prisma.incident.update({ where: { id: target.id }, data: { status } });

    await prisma.notification.create({
      data: {
        userId: target.reportedById,
        type: status === "RESOLU" ? "INCIDENT_RESOLVED" : "INCIDENT_STATUS_CHANGED",
        title: "Statut mis à jour",
        message: `Votre signalement « ${target.title} » est désormais : ${status}`,
        incidentId: target.id,
      },
    });
    logSecurityEvent("INCIDENT_STATUS_CHANGED", {
      userId: req.user!.id, incidentId: target.id, status,
    });
    res.json({ success: true, data: updated });
  },
);

// ---- DELETE /api/incidents/:id (owner OR ADMIN/SUPER_ADMIN) -----------------
incidentsRouter.delete("/:id", requireAuth, async (req, res) => {
  const target = await prisma.incident.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ success: false, error: "Incident introuvable" });
  const isPrivileged = req.user!.role === Role.ADMIN || req.user!.role === Role.SUPER_ADMIN;
  if (target.reportedById !== req.user!.id && !isPrivileged) {
    return res.status(403).json({ success: false, error: "Accès refusé" });
  }
  await prisma.incident.delete({ where: { id: target.id } });
  logSecurityEvent("INCIDENT_DELETED", { userId: req.user!.id, incidentId: target.id });
  res.json({ success: true, data: { id: target.id } });
});

// ---- GET /api/incidents/stats/overview (ADMIN+) -----------------------------
incidentsRouter.get(
  "/stats/overview",
  requireAuth,
  checkRole([Role.ADMIN, Role.AUTORITE, Role.SUPER_ADMIN]),
  async (_req, res) => {
    const [total, byStatus, byType, bySeverity] = await Promise.all([
      prisma.incident.count(),
      prisma.incident.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.incident.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.incident.groupBy({ by: ["severity"], _count: { _all: true } }),
    ]);
    res.json({ success: true, data: { total, byStatus, byType, bySeverity } });
  },
);
