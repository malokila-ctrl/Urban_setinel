import { Router } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "../prisma.js";
import { signToken } from "../jwt.js";
import { validateBody } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { logSecurityEvent } from "../security-log.js";

export const authRouter = Router();

// Strong password: ≥8 chars, ≥1 letter and ≥1 digit.
const strongPassword = z
  .string()
  .min(8, "8 caractères minimum")
  .max(128)
  .regex(/[A-Za-z]/, "doit contenir une lettre")
  .regex(/[0-9]/, "doit contenir un chiffre");

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(255).toLowerCase(),
    password: strongPassword,
  })
  .strict(); // ⛔ rejette tout champ inattendu (ex: `role`)

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).max(128),
});

/**
 * POST /api/auth/register
 * Public. Always creates a CITIZEN — the role from the body is IGNORED.
 */
authRouter.post("/register", validateBody(registerSchema), async (req, res) => {
  const { fullName, email, password } = req.body as z.infer<typeof registerSchema>;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ success: false, error: "E-mail déjà utilisé" });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      password: passwordHash,
      // SECURITY: hardcoded — never trust the client.
      role: Role.CITIZEN,
    },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true },
  });

  const token = signToken({ userId: user.id, role: user.role });
  logSecurityEvent("REGISTER", { userId: user.id, email: user.email });
  res.status(201).json({ success: true, data: { user, token } });
});

/**
 * POST /api/auth/login
 */
authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;

  const user = await prisma.user.findUnique({ where: { email } });
  // Same response for "not found" and "wrong password" → no user enumeration.
  if (!user || !user.isActive) {
    logSecurityEvent("LOGIN_FAILED", { email });
    return res.status(401).json({ success: false, error: "Identifiants invalides" });
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    logSecurityEvent("LOGIN_FAILED", { email, userId: user.id });
    return res.status(401).json({ success: false, error: "Identifiants invalides" });
  }

  const token = signToken({ userId: user.id, role: user.role });
  logSecurityEvent("LOGIN_SUCCESS", { userId: user.id, role: user.role });
  res.json({
    success: true,
    data: {
      user: {
        id: user.id, email: user.email, fullName: user.fullName,
        role: user.role, createdAt: user.createdAt,
      },
      token,
    },
  });
});

/** GET /api/auth/me — current user (any authenticated role) */
authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});
