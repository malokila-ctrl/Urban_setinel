/**
 * API client — Urban Sentinel backend (Express + MySQL + Prisma).
 *
 * Pour brancher le frontend sur le backend réel :
 *   1. Lancer le backend : `cd server && npm run dev`
 *   2. Définir VITE_API_URL=http://localhost:4000 dans `.env.local`
 *   3. Importer ces helpers depuis vos pages / stores.
 */
import axios, { AxiosError } from "axios";
import type {
  Incident, IncidentStatus, IncidentSeverity, IncidentType, User,
} from "@/types/domain";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 15_000,
});

/** Inject the JWT stored by the auth flow on every request. */
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem("us.token");
    if (raw) config.headers.Authorization = `Bearer ${raw}`;
  }
  return config;
});

export interface ApiEnvelope<T> { success: boolean; data: T; error?: string }

function unwrap<T>(p: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  return p.then((r) => {
    if (!r.data.success) throw new Error(r.data.error ?? "Erreur API");
    return r.data.data;
  }).catch((e: AxiosError<ApiEnvelope<unknown>>) => {
    const msg = e.response?.data?.error ?? e.message ?? "Erreur réseau";
    throw new Error(msg);
  });
}

// ---- Auth -------------------------------------------------------------------
export const authApi = {
  register: (body: { fullName: string; email: string; password: string }) =>
    unwrap<{ user: User; token: string }>(apiClient.post("/auth/register", body)),
  login: (body: { email: string; password: string }) =>
    unwrap<{ user: User; token: string }>(apiClient.post("/auth/login", body)),
  me: () => unwrap<User>(apiClient.get("/auth/me")),
};

// ---- Incidents --------------------------------------------------------------
export interface IncidentDTO extends Incident {
  reportedBy?: { id: string; fullName: string; role: string };
}

export const incidentsApi = {
  list: (params?: { status?: IncidentStatus; type?: IncidentType; q?: string }) =>
    unwrap<IncidentDTO[]>(apiClient.get("/incidents", { params })),
  get: (id: string) => unwrap<IncidentDTO>(apiClient.get(`/incidents/${id}`)),
  create: (input: {
    title: string; description: string;
    type: string; severity: IncidentSeverity;
    lat: number; lng: number; address?: string;
    image?: File;
  }) => {
    const fd = new FormData();
    Object.entries(input).forEach(([k, v]) => {
      if (v !== undefined && k !== "image") fd.append(k, String(v));
    });
    if (input.image) fd.append("image", input.image);
    return unwrap<IncidentDTO>(
      apiClient.post("/incidents", fd, { headers: { "Content-Type": "multipart/form-data" } }),
    );
  },
  updateStatus: (id: string, status: IncidentStatus) =>
    unwrap<IncidentDTO>(apiClient.patch(`/incidents/${id}/status`, { status })),
  remove: (id: string) => unwrap<{ id: string }>(apiClient.delete(`/incidents/${id}`)),
  stats: () => unwrap<{
    total: number;
    byStatus: Array<{ status: IncidentStatus; _count: { _all: number } }>;
    byType: Array<{ type: IncidentType; _count: { _all: number } }>;
    bySeverity: Array<{ severity: IncidentSeverity; _count: { _all: number } }>;
  }>(apiClient.get("/incidents/stats/overview")),
};

// ---- Notifications ----------------------------------------------------------
export interface NotificationDTO {
  id: string; type: string; title: string; message: string;
  isRead: boolean; incidentId: string | null; createdAt: string;
}
export const notificationsApi = {
  list: () => unwrap<{ items: NotificationDTO[]; unread: number }>(apiClient.get("/notifications")),
  markRead: (id: string) => unwrap(apiClient.patch(`/notifications/${id}/read`)),
  markAllRead: () => unwrap(apiClient.post("/notifications/read-all")),
};

// ---- Comments ---------------------------------------------------------------
export const commentsApi = {
  create: (incidentId: string, content: string) =>
    unwrap(apiClient.post("/comments", { incidentId, content })),
  remove: (id: string) => unwrap(apiClient.delete(`/comments/${id}`)),
};
