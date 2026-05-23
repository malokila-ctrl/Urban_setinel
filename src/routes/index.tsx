import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { Button } from "@/components/ui/button";
import {
  ShieldAlert, AlertTriangle, Map, BarChart3,
  Lock, Server, Activity, Mail, Phone, MapPin, Github,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const session = useAuthStore((s) => s.session);
  const navigate = useNavigate();

  useEffect(() => {
    if (session) navigate({ to: "/dashboard" });
  }, [session, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white,transparent_40%),radial-gradient(circle_at_80%_60%,white,transparent_50%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-6 py-20 lg:py-28">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <ShieldAlert className="h-3.5 w-3.5" />
            Madagascar 2035 — Plateforme nationale
          </div>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Anticiper et gérer les crises urbaines en temps réel.
          </h1>
          <p className="max-w-2xl text-lg text-white/80">
            Une plateforme intégrée pour signaler, classifier, cartographier et coordonner
            la réponse aux incidents urbains à travers les villes malgaches.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild className="bg-white text-primary hover:bg-white/90">
              <Link to="/register">Créer un compte</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link to="/login">Se connecter</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: AlertTriangle,
              title: "Signalement citoyen",
              desc: "Les habitants signalent les incidents avec photo et géolocalisation. Classification automatique du type et de la gravité.",
            },
            {
              icon: Map,
              title: "Cartographie temps réel",
              desc: "Visualisation interactive de tous les incidents sur Antananarivo et les grandes agglomérations malgaches.",
            },
            {
              icon: BarChart3,
              title: "Dashboard analytique",
              desc: "Statistiques, tendances et graphiques pour les autorités : prendre les bonnes décisions, plus vite.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 rounded-2xl border border-border bg-card p-8 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                Une plateforme sécurisée par conception
              </h2>
              <p className="mt-3 text-muted-foreground">
                Urban Sentinel applique les standards de sécurité de l'industrie :
                authentification JWT, mots de passe hachés avec bcrypt, validation
                stricte côté serveur et hiérarchie de rôles vérifiée à chaque
                requête. Aucun accès privilégié ne peut être obtenu depuis
                l'inscription publique.
              </p>
              <Button asChild className="mt-6">
                <Link to="/register">Créer un compte citoyen</Link>
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Lock, title: "JWT + bcrypt", desc: "Sessions signées, mots de passe hachés (cost 12)." },
                { icon: ShieldAlert, title: "RBAC strict", desc: "4 rôles vérifiés côté backend à chaque appel." },
                { icon: Server, title: "API durcie", desc: "Helmet, CORS, rate-limit et validation Zod." },
                { icon: Activity, title: "Audit logs", desc: "Traçabilité complète des actions sensibles." },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.title} className="rounded-xl border border-border bg-muted/30 p-4">
                    <Icon className="mb-2 h-4 w-4 text-primary" />
                    <div className="text-sm font-semibold">{b.title}</div>
                    <div className="text-xs text-muted-foreground">{b.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-10 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-bold">Urban Sentinel</div>
                  <div className="text-xs text-muted-foreground">Madagascar 2035</div>
                </div>
              </div>
              <p className="mt-4 max-w-md text-sm text-muted-foreground">
                Plateforme nationale de simulation et d'anticipation des crises
                urbaines. Un outil de coordination entre citoyens, autorités et
                services d'urgence pour bâtir des villes plus résilientes.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">React 19</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">TypeScript</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">Node.js</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">PostgreSQL</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">JWT</span>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold">Plateforme</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/login" className="hover:text-foreground">Connexion</Link></li>
                <li><Link to="/register" className="hover:text-foreground">Inscription</Link></li>
                <li><a href="#" className="hover:text-foreground">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground">Politique de sécurité</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold">Contact</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> contact@urban-sentinel.mg</li>
                <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> +261 20 22 000 00</li>
                <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Antananarivo, Madagascar</li>
                <li className="flex items-center gap-2"><Github className="h-3.5 w-3.5" /> github.com/urban-sentinel</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
            <div>
              © {new Date().getFullYear()} Urban Sentinel — Projet académique de fin d'études.
              Tous droits réservés.
            </div>
            <div className="flex items-center gap-4">
              <span>v1.0.0</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Système opérationnel
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
