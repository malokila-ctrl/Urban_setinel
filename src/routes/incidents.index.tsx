import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useIncidentsStore } from "@/stores/incidents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import { SeverityBadge, StatusBadge, TypeBadge } from "@/components/IncidentBadges";
import { TYPE_LABEL, STATUS_LABEL } from "@/lib/incidents";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export const Route = createFileRoute("/incidents/")({
  component: () => (
    <ProtectedShell>
      <IncidentsList />
    </ProtectedShell>
  ),
});

function IncidentsList() {
  const ensureSeeded = useIncidentsStore((s) => s.ensureSeeded);
  const incidents = useIncidentsStore((s) => s.incidents);
  useEffect(() => { ensureSeeded(); }, [ensureSeeded]);

  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(() => {
    return incidents.filter((i) => {
      if (type !== "all" && i.type !== type) return false;
      if (status !== "all" && i.status !== status) return false;
      if (q.trim()) {
        const txt = `${i.title} ${i.description} ${i.address ?? ""}`.toLowerCase();
        if (!txt.includes(q.toLowerCase().trim())) return false;
      }
      return true;
    });
  }, [incidents, q, type, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Incidents</h1>
          <p className="text-muted-foreground">{filtered.length} incident(s) affiché(s)</p>
        </div>
        <Button asChild>
          <Link to="/incidents/nouveau"><Plus className="mr-2 h-4 w-4" /> Signaler</Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher titre, description, quartier…"
            className="pl-9"
          />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            {Object.entries(TYPE_LABEL).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            Aucun incident ne correspond aux critères.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((i) => (
              <Link
                key={i.id}
                to="/incidents/$id"
                params={{ id: i.id }}
                className="flex items-start gap-4 p-4 transition-colors hover:bg-muted/40"
              >
                {i.imageDataUrl ? (
                  <img src={i.imageDataUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-border" />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                    {format(new Date(i.createdAt), "dd/MM")}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="truncate font-semibold">{i.title}</h3>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {format(new Date(i.createdAt), "dd MMM HH:mm", { locale: fr })}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{i.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <TypeBadge value={i.type} />
                    <SeverityBadge value={i.severity} />
                    <StatusBadge value={i.status} />
                    {i.address && <span className="text-xs text-muted-foreground">📍 {i.address}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
