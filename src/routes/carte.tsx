import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useIncidentsStore } from "@/stores/incidents";
import { IncidentsMap } from "@/components/IncidentsMap";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { TYPE_LABEL, TYPE_COLOR, SEVERITY_LABEL } from "@/lib/incidents";
import type { IncidentSeverity, IncidentType } from "@/types/domain";

export const Route = createFileRoute("/carte")({
  component: () => (
    <ProtectedShell>
      <CartePage />
    </ProtectedShell>
  ),
});

function CartePage() {
  const ensureSeeded = useIncidentsStore((s) => s.ensureSeeded);
  const incidents = useIncidentsStore((s) => s.incidents);
  const navigate = useNavigate();
  useEffect(() => { ensureSeeded(); }, [ensureSeeded]);

  const [type, setType] = useState<string>("all");
  const [sev, setSev] = useState<string>("all");

  const filtered = useMemo(
    () => incidents.filter((i) =>
      (type === "all" || i.type === type) &&
      (sev === "all" || i.severity === sev),
    ),
    [incidents, type, sev],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Carte des incidents</h1>
          <p className="text-muted-foreground">
            {filtered.length} incident(s) sur la carte d'Antananarivo
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les types</SelectItem>
              {Object.entries(TYPE_LABEL).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sev} onValueChange={setSev}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Gravité" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les gravités</SelectItem>
              {Object.entries(SEVERITY_LABEL).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <IncidentsMap
        incidents={filtered}
        height="calc(100vh - 240px)"
        onIncidentClick={(id) => navigate({ to: "/incidents/$id", params: { id } })}
      />

      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="text-sm font-semibold mb-3">Légende — types d'incidents</div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {(Object.keys(TYPE_LABEL) as IncidentType[]).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: TYPE_COLOR[t] }} />
              <span>{TYPE_LABEL[t]}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          La taille du marqueur indique la gravité ({(Object.keys(SEVERITY_LABEL) as IncidentSeverity[]).map((s) => SEVERITY_LABEL[s]).join(" → ")}).
        </div>
      </div>
    </div>
  );
}
