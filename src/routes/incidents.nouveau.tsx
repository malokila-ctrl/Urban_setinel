import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ProtectedShell } from "@/components/ProtectedShell";
import { IncidentForm } from "@/components/IncidentForm";
import { useIncidentsStore } from "@/stores/incidents";
import { useAuthStore } from "@/stores/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/incidents/nouveau")({
  component: () => (
    <ProtectedShell>
      <NewIncidentPage />
    </ProtectedShell>
  ),
});

function NewIncidentPage() {
  const create = useIncidentsStore((s) => s.create);
  const session = useAuthStore((s) => s.session);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Signaler un incident</h1>
        <p className="text-muted-foreground">
          Décrivez la situation. Le type et la gravité sont détectés automatiquement.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <IncidentForm
          submitting={submitting}
          onSubmit={(data) => {
            if (!session) return;
            setSubmitting(true);
            const inc = create({
              ...data,
              reportedById: session.user.id,
              reportedByName: session.user.fullName,
            });
            setSubmitting(false);
            toast.success("Incident enregistré");
            navigate({ to: "/incidents/$id", params: { id: inc.id } });
          }}
        />
      </div>
    </div>
  );
}
