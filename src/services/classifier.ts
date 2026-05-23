import type { IncidentType, IncidentSeverity } from "@/types/domain";

/**
 * Rule-based automatic classification of incidents.
 * Replace with a backend ML/LLM call when available — the function
 * signature is intentionally pure to make swapping trivial.
 */
const TYPE_KEYWORDS: Record<IncidentType, string[]> = {
  accident: ["accident", "collision", "voiture", "moto", "renversement", "choc"],
  inondation: ["inondation", "crue", "eau", "pluie", "débordement", "submergé", "submerge"],
  incendie: ["incendie", "feu", "flammes", "brûle", "brule", "fumée", "fumee"],
  manifestation: ["manifestation", "manif", "émeute", "emeute", "rassemblement", "blocage"],
  panne_electrique: ["panne", "électricité", "electricite", "coupure", "jirama", "courant"],
  embouteillage: ["embouteillage", "trafic", "bouchon", "circulation", "saturé", "sature"],
  effondrement: ["effondrement", "écroulement", "ecroulement", "mur", "bâtiment", "batiment"],
  autre: [],
};

const SEVERITY_KEYWORDS: Record<Exclude<IncidentSeverity, "faible">, string[]> = {
  critique: ["mort", "décès", "deces", "victime", "grave", "urgent", "critique", "explosion"],
  elevee: ["blessé", "blesse", "important", "majeur", "danger"],
  moyenne: ["modéré", "modere", "moyen", "préoccupant", "preoccupant"],
};

export function classifyIncident(title: string, description: string): {
  type: IncidentType;
  severity: IncidentSeverity;
} {
  const text = `${title} ${description}`.toLowerCase();

  let type: IncidentType = "autre";
  let bestScore = 0;
  for (const [t, kws] of Object.entries(TYPE_KEYWORDS) as [IncidentType, string[]][]) {
    const score = kws.filter((k) => text.includes(k)).length;
    if (score > bestScore) {
      bestScore = score;
      type = t;
    }
  }

  let severity: IncidentSeverity = "faible";
  if (SEVERITY_KEYWORDS.critique.some((k) => text.includes(k))) severity = "critique";
  else if (SEVERITY_KEYWORDS.elevee.some((k) => text.includes(k))) severity = "elevee";
  else if (SEVERITY_KEYWORDS.moyenne.some((k) => text.includes(k))) severity = "moyenne";

  return { type, severity };
}
