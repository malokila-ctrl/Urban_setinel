import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Incident } from "@/types/domain";
import { generateSeedIncidents } from "@/services/seed";
import { classifyIncident } from "@/services/classifier";

interface IncidentsState {
  incidents: Incident[];
  initialized: boolean;
  ensureSeeded: () => void;
  create: (input: {
    title: string;
    description: string;
    lat: number;
    lng: number;
    address?: string;
    imageDataUrl?: string;
    reportedById: string;
    reportedByName: string;
  }) => Incident;
  update: (id: string, patch: Partial<Incident>) => void;
  remove: (id: string) => void;
  setStatus: (id: string, status: Incident["status"]) => void;
}

export const useIncidentsStore = create<IncidentsState>()(
  persist(
    (set, get) => ({
      incidents: [],
      initialized: false,
      ensureSeeded: () => {
        if (get().initialized) return;
        set({ incidents: generateSeedIncidents(28), initialized: true });
      },
      create: (input) => {
        const { type, severity } = classifyIncident(input.title, input.description);
        const now = new Date().toISOString();
        const incident: Incident = {
          id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: input.title,
          description: input.description,
          type,
          severity,
          status: "signale",
          lat: input.lat,
          lng: input.lng,
          address: input.address,
          imageDataUrl: input.imageDataUrl,
          reportedById: input.reportedById,
          reportedByName: input.reportedByName,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ incidents: [incident, ...s.incidents] }));
        return incident;
      },
      update: (id, patch) =>
        set((s) => ({
          incidents: s.incidents.map((i) =>
            i.id === id ? { ...i, ...patch, updatedAt: new Date().toISOString() } : i,
          ),
        })),
      remove: (id) => set((s) => ({ incidents: s.incidents.filter((i) => i.id !== id) })),
      setStatus: (id, status) =>
        set((s) => ({
          incidents: s.incidents.map((i) =>
            i.id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i,
          ),
        })),
    }),
    { name: "crise-incidents" },
  ),
);
