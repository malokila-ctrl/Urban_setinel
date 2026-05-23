/**
 * Domain types for "Plateforme de Simulation et d'Anticipation
 * des Crises Urbaines à Madagascar (2035)".
 *
 * These types match the Prisma schema in BACKEND_SPEC.md so that
 * swapping the mock service for a real REST API only requires
 * changing the implementation in src/services/api.ts.
 */

export type UserRole = "citoyen" | "autorite" | "admin" | "super_admin";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type IncidentType =
  | "accident"
  | "inondation"
  | "incendie"
  | "manifestation"
  | "panne_electrique"
  | "embouteillage"
  | "effondrement"
  | "autre";

export type IncidentSeverity = "faible" | "moyenne" | "elevee" | "critique";
export type IncidentStatus = "signale" | "en_cours" | "resolu" | "rejete";

export interface Incident {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  /** WGS84 latitude (Antananarivo region by default) */
  lat: number;
  lng: number;
  address?: string;
  imageDataUrl?: string;
  reportedById: string;
  reportedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  user: User;
  token: string; // mock JWT, swap for real one when wiring backend
}
