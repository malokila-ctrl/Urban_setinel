import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useIncidentsStore } from "@/stores/incidents";
import { TYPE_LABEL, TYPE_COLOR, STATUS_LABEL } from "@/lib/incidents";
import {
  AlertTriangle, CheckCircle2, Clock, Flame, ArrowRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { format, subDays, startOfDay } from "date-fns";
import { fr } from "date-fns/locale";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <ProtectedShell>
      <DashboardPage />
    </ProtectedShell>
  ),
});

function StatCard({
  label, value, icon: Icon, tone,
}: {
  label: string; value: number | string;
  icon: typeof AlertTriangle;
  tone: "primary" | "warning" | "success" | "destructive";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    warning: "bg-warning/15 text-warning-foreground",
    success: "bg-success/15 text-success",
    destructive: "bg-destructive/15 text-destructive",
  };
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-1 text-3xl font-bold">{value}</div>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  const ensureSeeded = useIncidentsStore((s) => s.ensureSeeded);
  const incidents = useIncidentsStore((s) => s.incidents);

  useEffect(() => { ensureSeeded(); }, [ensureSeeded]);

  const stats = useMemo(() => {
    const total = incidents.length;
    const enCours = incidents.filter((i) => i.status === "en_cours").length;
    const resolus = incidents.filter((i) => i.status === "resolu").length;
    const critiques = incidents.filter((i) => i.severity === "critique").length;
    return { total, enCours, resolus, critiques };
  }, [incidents]);

  const byType = useMemo(() => {
    const map = new Map<string, number>();
    incidents.forEach((i) => map.set(i.type, (map.get(i.type) ?? 0) + 1));
    return Array.from(map.entries()).map(([type, count]) => ({
      type,
      label: TYPE_LABEL[type as keyof typeof TYPE_LABEL],
      count,
      color: TYPE_COLOR[type as keyof typeof TYPE_COLOR],
    }));
  }, [incidents]);

  const byStatus = useMemo(() => {
    const map = new Map<string, number>();
    incidents.forEach((i) => map.set(i.status, (map.get(i.status) ?? 0) + 1));
    return Array.from(map.entries()).map(([status, count]) => ({
      status,
      label: STATUS_LABEL[status as keyof typeof STATUS_LABEL],
      count,
    }));
  }, [incidents]);

  const last14 = useMemo(() => {
    const days: { date: string; label: string; count: number }[] = [];
    for (let d = 13; d >= 0; d--) {
      const day = startOfDay(subDays(new Date(), d));
      days.push({
        date: day.toISOString(),
        label: format(day, "dd/MM", { locale: fr }),
        count: 0,
      });
    }
    incidents.forEach((i) => {
      const day = startOfDay(new Date(i.createdAt)).toISOString();
      const slot = days.find((d) => d.date === day);
      if (slot) slot.count += 1;
    });
    return days;
  }, [incidents]);

  const recent = [...incidents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la situation urbaine en temps réel.</p>
        </div>
        <Button asChild>
          <Link to="/incidents/nouveau">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Signaler un incident
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total incidents" value={stats.total} icon={AlertTriangle} tone="primary" />
        <StatCard label="En cours" value={stats.enCours} icon={Clock} tone="warning" />
        <StatCard label="Résolus" value={stats.resolus} icon={CheckCircle2} tone="success" />
        <StatCard label="Critiques" value={stats.critiques} icon={Flame} tone="destructive" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Évolution sur 14 jours</h2>
            <p className="text-xs text-muted-foreground">Nombre d'incidents signalés par jour</p>
          </div>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={last14}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Par statut</h2>
          </div>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byStatus} dataKey="count" nameKey="label" outerRadius={90} label>
                  {byStatus.map((s, i) => (
                    <Cell
                      key={i}
                      fill={
                        s.status === "signale" ? "#eab308" :
                        s.status === "en_cours" ? "#3b82f6" :
                        s.status === "resolu" ? "#22c55e" : "#94a3b8"
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Répartition par type</h2>
          </div>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={byType} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" allowDecimals={false} fontSize={12} />
                <YAxis type="category" dataKey="label" fontSize={12} width={120} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {byType.map((t, i) => <Cell key={i} fill={t.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Incidents récents</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/incidents">Tout voir <ArrowRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </div>
          <ul className="space-y-3">
            {recent.length === 0 && (
              <li className="text-sm text-muted-foreground">Aucun incident enregistré.</li>
            )}
            {recent.map((i) => (
              <li key={i.id}>
                <Link
                  to="/incidents/$id"
                  params={{ id: i.id }}
                  className="flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-muted"
                >
                  <span
                    className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: TYPE_COLOR[i.type] }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{i.title}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {TYPE_LABEL[i.type]} · {i.address ?? "—"} · {format(new Date(i.createdAt), "dd MMM HH:mm", { locale: fr })}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
