import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useIncidentsStore } from "@/stores/incidents";
import { useAuthStore } from "@/stores/auth";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, MapPin, User, Trash2 } from "lucide-react";
import { SeverityBadge, StatusBadge, TypeBadge } from "@/components/IncidentBadges";
import { STATUS_LABEL } from "@/lib/incidents";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import type { IncidentStatus } from "@/types/domain";

export const Route = createFileRoute("/incidents/$id")({
  component: () => (
    <ProtectedShell>
      <IncidentDetail />
    </ProtectedShell>
  ),
});

function IncidentDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const incident = useIncidentsStore((s) => s.incidents.find((i) => i.id === id));
  const setStatus = useIncidentsStore((s) => s.setStatus);
  const remove = useIncidentsStore((s) => s.remove);
  const session = useAuthStore((s) => s.session);

  if (!incident) {
    return (
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-2xl font-bold">Incident introuvable</h1>
        <p className="mt-2 text-muted-foreground">Cet incident n'existe plus ou a été supprimé.</p>
        <Button asChild className="mt-6">
          <Link to="/incidents">Retour à la liste</Link>
        </Button>
      </div>
    );
  }

  const canManage = session?.user.role === "autorite" || session?.user.role === "admin";
  const canDelete = session?.user.role === "admin" || session?.user.id === incident.reportedById;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link to="/incidents"><ArrowLeft className="mr-2 h-4 w-4" /> Retour</Link>
      </Button>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {incident.imageDataUrl && (
          <img src={incident.imageDataUrl} alt={incident.title} className="h-64 w-full object-cover" />
        )}
        <div className="p-6 space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <TypeBadge value={incident.type} />
              <SeverityBadge value={incident.severity} />
              <StatusBadge value={incident.status} />
            </div>
            <h1 className="text-3xl font-bold">{incident.title}</h1>
            <p className="mt-3 text-muted-foreground whitespace-pre-line">{incident.description}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <div className="font-medium">{incident.address ?? "Localisation"}</div>
                <div className="text-xs text-muted-foreground">
                  {incident.lat.toFixed(5)}, {incident.lng.toFixed(5)}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <div className="font-medium">{incident.reportedByName}</div>
                <div className="text-xs text-muted-foreground">
                  Signalé le {format(new Date(incident.createdAt), "dd MMMM yyyy 'à' HH:mm", { locale: fr })}
                </div>
              </div>
            </div>
          </div>

          {canManage && (
            <div className="border-t border-border pt-5">
              <div className="text-sm font-medium mb-2">Mettre à jour le statut</div>
              <Select
                value={incident.status}
                onValueChange={(v) => {
                  setStatus(incident.id, v as IncidentStatus);
                  toast.success("Statut mis à jour");
                }}
              >
                <SelectTrigger className="w-full sm:w-64"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {canDelete && (
            <div className="border-t border-border pt-5">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" /> Supprimer cet incident
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer l'incident ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        remove(incident.id);
                        toast.success("Incident supprimé");
                        navigate({ to: "/incidents" });
                      }}
                    >
                      Supprimer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
