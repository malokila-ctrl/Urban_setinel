import type { IncidentSeverity, IncidentStatus, IncidentType } from "@/types/domain";

export const TYPE_LABEL: Record<IncidentType, string> = {
  accident: "Accident",
  inondation: "Inondation",
  incendie: "Incendie",
  manifestation: "Manifestation",
  panne_electrique: "Panne électrique",
  embouteillage: "Embouteillage",
  effondrement: "Effondrement",
  autre: "Autre",
};

export const SEVERITY_LABEL: Record<IncidentSeverity, string> = {
  faible: "Faible",
  moyenne: "Moyenne",
  elevee: "Élevée",
  critique: "Critique",
};

export const STATUS_LABEL: Record<IncidentStatus, string> = {
  signale: "Signalé",
  en_cours: "En cours",
  resolu: "Résolu",
  rejete: "Rejeté",
};

/** Returns a Tailwind class set keyed on a semantic token. */
export const SEVERITY_CLASS: Record<IncidentSeverity, string> = {
  faible: "bg-info/15 text-info border-info/30",
  moyenne: "bg-warning/15 text-warning-foreground border-warning/40",
  elevee: "bg-accent text-accent-foreground border-accent",
  critique: "bg-destructive/15 text-destructive border-destructive/40",
};

export const STATUS_CLASS: Record<IncidentStatus, string> = {
  signale: "bg-warning/15 text-warning-foreground border-warning/40",
  en_cours: "bg-info/15 text-info border-info/30",
  resolu: "bg-success/15 text-success border-success/40",
  rejete: "bg-muted text-muted-foreground border-border",
};

export const TYPE_COLOR: Record<IncidentType, string> = {
  accident: "#ef4444",
  inondation: "#3b82f6",
  incendie: "#f97316",
  manifestation: "#a855f7",
  panne_electrique: "#eab308",
  embouteillage: "#64748b",
  effondrement: "#7c2d12",
  autre: "#6b7280",
};
