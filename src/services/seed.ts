import type { Incident } from "@/types/domain";

/**
 * Seed data for Antananarivo (~30 incidents in / around the city).
 * Coordinates are real neighborhoods so the Leaflet map looks credible.
 */
const ANT: Array<[string, number, number]> = [
  ["Analakely", -18.9100, 47.5235],
  ["Antaninarenina", -18.9085, 47.5260],
  ["Isoraka", -18.9145, 47.5210],
  ["Andohalo", -18.9165, 47.5275],
  ["Ambohijatovo", -18.9190, 47.5240],
  ["Tsaralalàna", -18.9035, 47.5215],
  ["Behoririka", -18.9050, 47.5290],
  ["Soarano", -18.9070, 47.5230],
  ["Ankorondrano", -18.8800, 47.5300],
  ["Ivandry", -18.8650, 47.5400],
  ["Ambohibao", -18.8400, 47.4900],
  ["Andohatapenaka", -18.8950, 47.5050],
  ["67ha", -18.9230, 47.5150],
  ["Anosibe", -18.9300, 47.5220],
  ["Ambohimanarina", -18.8500, 47.5050],
  ["Ankatso", -18.9100, 47.5550],
  ["Ambohipo", -18.9180, 47.5500],
  ["Itaosy", -18.9320, 47.4800],
  ["Andoharanofotsy", -18.9750, 47.5350],
  ["Ankadimbahoaka", -18.9450, 47.5300],
  ["Anosizato", -18.9200, 47.5050],
  ["Mahamasina", -18.9220, 47.5295],
  ["Ampandrana", -18.8950, 47.5320],
  ["Antanimena", -18.8970, 47.5260],
  ["Ambodivona", -18.8870, 47.5260],
  ["Ambatobe", -18.8750, 47.5500],
  ["Manjakaray", -18.8870, 47.5180],
  ["Andravoahangy", -18.8950, 47.5350],
  ["Tanjombato", -18.9700, 47.5250],
  ["Ivato", -18.7950, 47.4790],
];

const TYPES: Incident["type"][] = [
  "accident", "inondation", "incendie", "manifestation",
  "panne_electrique", "embouteillage", "effondrement",
];
const SEVS: Incident["severity"][] = ["faible", "moyenne", "elevee", "critique"];
const STATUSES: Incident["status"][] = ["signale", "en_cours", "resolu"];

const TEMPLATES: Record<Incident["type"], { title: string; desc: string }[]> = {
  accident: [
    { title: "Collision frontale", desc: "Deux voitures impliquées, circulation perturbée." },
    { title: "Renversement de moto", desc: "Conducteur blessé, attente des secours." },
  ],
  inondation: [
    { title: "Route submergée", desc: "Forte pluie, eau jusqu'aux genoux, accès bloqué." },
    { title: "Débordement de canal", desc: "Quartier entier inondé après les averses." },
  ],
  incendie: [
    { title: "Feu d'habitation", desc: "Incendie déclaré dans une maison, fumée visible." },
    { title: "Marché en flammes", desc: "Plusieurs étals brûlent, pompiers sur place." },
  ],
  manifestation: [
    { title: "Rassemblement public", desc: "Manifestation pacifique, axe principal bloqué." },
    { title: "Blocage de rue", desc: "Manif spontanée, circulation déviée." },
  ],
  panne_electrique: [
    { title: "Coupure JIRAMA", desc: "Panne électrique généralisée dans le quartier." },
    { title: "Câble arraché", desc: "Coupure de courant suite à la chute d'un poteau." },
  ],
  embouteillage: [
    { title: "Trafic saturé", desc: "Heure de pointe, embouteillage important." },
    { title: "Bouchon prolongé", desc: "Circulation à l'arrêt depuis 30 minutes." },
  ],
  effondrement: [
    { title: "Mur effondré", desc: "Effondrement partiel, route partiellement bloquée." },
    { title: "Bâtiment fragilisé", desc: "Risque d'écroulement signalé par les riverains." },
  ],
  autre: [{ title: "Incident divers", desc: "Situation à clarifier sur place." }],
};

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

export function generateSeedIncidents(count = 28): Incident[] {
  const incidents: Incident[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const [area, lat, lng] = ANT[i % ANT.length];
    const type = rand(TYPES);
    const tpl = rand(TEMPLATES[type]);
    const severity = rand(SEVS);
    const status = rand(STATUSES);
    const ageDays = Math.floor(Math.random() * 14);
    const created = new Date(now - ageDays * 86400000 - Math.random() * 86400000);
    incidents.push({
      id: `seed-${i}-${Math.random().toString(36).slice(2, 8)}`,
      title: tpl.title,
      description: tpl.desc,
      type,
      severity,
      status,
      lat: lat + (Math.random() - 0.5) * 0.008,
      lng: lng + (Math.random() - 0.5) * 0.008,
      address: area,
      reportedById: "seed-user",
      reportedByName: "Système (seed)",
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
    });
  }
  return incidents;
}

export const ANTANANARIVO_CENTER: [number, number] = [-18.9100, 47.5235];
