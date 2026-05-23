import { createFileRoute } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useAuthStore } from "@/stores/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import type { UserRole } from "@/types/domain";

export const Route = createFileRoute("/utilisateurs")({
  component: () => (
    <ProtectedShell requireRole="super_admin">
      <UsersPage />
    </ProtectedShell>
  ),
});

const ROLE_LABEL: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  autorite: "Autorité",
  citoyen: "Citoyen",
};

const ROLE_CLASS: Record<UserRole, string> = {
  super_admin: "bg-primary/15 text-primary border-primary/40",
  admin: "bg-destructive/15 text-destructive border-destructive/40",
  autorite: "bg-info/15 text-info border-info/30",
  citoyen: "bg-muted text-muted-foreground border-border",
};

function UsersPage() {
  const knownUsers = useAuthStore((s) => s.knownUsers);
  const session = useAuthStore((s) => s.session);
  const deleteUser = useAuthStore((s) => s.deleteUser);
  const changeRole = useAuthStore((s) => s.changeRole);

  const handleDelete = (id: string, name: string) => {
    const r = deleteUser(id);
    if (!r.ok) toast.error(r.error);
    else toast.success(`${name} supprimé`);
  };

  const handleRoleChange = (id: string, role: Exclude<UserRole, "super_admin">) => {
    const r = changeRole(id, role);
    if (!r.ok) toast.error(r.error);
    else toast.success("Rôle mis à jour");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
          <ShieldCheck className="h-7 w-7 text-primary" />
          Utilisateurs
        </h1>
        <p className="text-muted-foreground">
          {knownUsers.length} compte(s) — gestion réservée au <strong>SUPER_ADMIN</strong>
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Nom</th>
              <th className="px-4 py-3 font-medium">E-mail</th>
              <th className="px-4 py-3 font-medium">Rôle</th>
              <th className="px-4 py-3 font-medium">Inscrit le</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {knownUsers.map(({ user }) => {
              const isSelf = session?.user.id === user.id;
              const isSuper = user.role === "super_admin";
              const locked = isSelf || isSuper;
              return (
                <tr key={user.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">
                    {user.fullName}
                    {isSelf && <span className="ml-2 text-xs text-muted-foreground">(vous)</span>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3">
                    {isSuper ? (
                      <Badge variant="outline" className={ROLE_CLASS[user.role]}>
                        {ROLE_LABEL[user.role]}
                      </Badge>
                    ) : (
                      <Select
                        value={user.role}
                        onValueChange={(v) =>
                          handleRoleChange(user.id, v as Exclude<UserRole, "super_admin">)
                        }
                      >
                        <SelectTrigger className="h-8 w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="citoyen">Citoyen</SelectItem>
                          <SelectItem value="autorite">Autorité</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {format(new Date(user.createdAt), "dd MMM yyyy", { locale: fr })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={locked}
                          title={
                            isSuper
                              ? "Un SUPER_ADMIN ne peut pas être supprimé"
                              : isSelf
                              ? "Vous ne pouvez pas vous supprimer"
                              : "Supprimer"
                          }
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer cet utilisateur ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Le compte de <strong>{user.fullName}</strong> sera définitivement
                            supprimé. Cette action est irréversible.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(user.id, user.fullName)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
