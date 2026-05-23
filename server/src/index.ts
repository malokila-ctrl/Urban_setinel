import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import rateLimit from "express-rate-limit";
import { env } from "./env.js";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { incidentsRouter } from "./routes/incidents.js";
import { commentsRouter } from "./routes/comments.js";
import { notificationsRouter } from "./routes/notifications.js";
import { errorHandler, notFound } from "./middleware/error.js";

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));

// Generic rate limit; stricter on /auth.
app.use(rateLimit({ windowMs: 60_000, limit: 200 }));
app.use("/api/auth", rateLimit({ windowMs: 60_000, limit: 20 }));

// Static uploads (images d'incidents)
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads"), {
  maxAge: "7d", fallthrough: true,
}));

app.get("/health", (_req, res) => res.json({ success: true, data: { ok: true } }));

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/incidents", incidentsRouter);
app.use("/api/comments", commentsRouter);
app.use("/api/notifications", notificationsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`✓ Urban Sentinel API running on http://localhost:${env.PORT}`);
});
