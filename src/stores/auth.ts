import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthSession, User, UserRole } from "@/types/domain";

/**
 * Mock auth store. Mirrors the real backend (server/) — security rules
 * enforced here are the same as those enforced by the Express middlewares.
 *
 * SECURITY (mirrors server/src/routes/*.ts):
 *  - Registration ALWAYS creates a "citoyen". The role field on the form
 *    does not exist; even if forged, this store ignores it.
 *  - SUPER_ADMIN is unique, seeded only, and cannot be created/promoted/
 *    demoted/disabled/deleted by anyone.
 *  - Only SUPER_ADMIN can list users, change roles or delete users.
 *  - SUPER_ADMIN cannot suppress themselves.
 *  - Role changes via this store can only target ADMIN / AUTORITE / CITIZEN.
 */
type AssignableRole = Exclude<UserRole, "super_admin">;

interface AuthState {
  session: AuthSession | null;
  knownUsers: Array<{ email: string; password: string; user: User }>;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (input: {
    fullName: string; email: string; password: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => void;
  deleteUser: (userId: string) => { ok: true } | { ok: false; error: string };
  changeRole: (userId: string, role: AssignableRole) => { ok: true } | { ok: false; error: string };
}

const seedUsers: AuthState["knownUsers"] = [
  {
    email: "superadmin@crise.mg",
    password: "ChangeMe!Now#2035",
    user: {
      id: "u-superadmin",
      fullName: "Super Admin",
      email: "superadmin@crise.mg",
      role: "super_admin",
      createdAt: new Date().toISOString(),
    },
  },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      knownUsers: seedUsers,
      login: async (email, password) => {
        await new Promise((r) => setTimeout(r, 300));
        const found = get().knownUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
        );
        if (!found) return { ok: false, error: "Identifiants invalides" };
        set({
          session: {
            user: found.user,
            token: `mock.${found.user.id}.${Date.now()}`,
          },
        });
        return { ok: true };
      },
      register: async ({ fullName, email, password }) => {
        await new Promise((r) => setTimeout(r, 300));
        if (get().knownUsers.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          return { ok: false, error: "Cet e-mail est déjà utilisé" };
        }
        // SECURITY: role is forced. Always "citoyen".
        const user: User = {
          id: `u-${Math.random().toString(36).slice(2, 9)}`,
          fullName,
          email,
          role: "citoyen",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          knownUsers: [...s.knownUsers, { email, password, user }],
          session: { user, token: `mock.${user.id}.${Date.now()}` },
        }));
        return { ok: true };
      },
      logout: () => set({ session: null }),
      deleteUser: (userId) => {
        const { session, knownUsers } = get();
        if (!session || session.user.role !== "super_admin") {
          return { ok: false, error: "Action réservée au SUPER_ADMIN" };
        }
        if (session.user.id === userId) {
          return { ok: false, error: "Le SUPER_ADMIN ne peut pas se supprimer lui-même" };
        }
        const target = knownUsers.find((u) => u.user.id === userId);
        if (!target) return { ok: false, error: "Utilisateur introuvable" };
        if (target.user.role === "super_admin") {
          return { ok: false, error: "Un SUPER_ADMIN ne peut pas être supprimé" };
        }
        set({ knownUsers: knownUsers.filter((u) => u.user.id !== userId) });
        return { ok: true };
      },
      changeRole: (userId, role) => {
        const { session, knownUsers } = get();
        if (!session || session.user.role !== "super_admin") {
          return { ok: false, error: "Action réservée au SUPER_ADMIN" };
        }
        const target = knownUsers.find((u) => u.user.id === userId);
        if (!target) return { ok: false, error: "Utilisateur introuvable" };
        if (target.user.role === "super_admin") {
          return { ok: false, error: "Le rôle d'un SUPER_ADMIN ne peut pas être modifié" };
        }
        set({
          knownUsers: knownUsers.map((u) =>
            u.user.id === userId ? { ...u, user: { ...u.user, role } } : u,
          ),
        });
        return { ok: true };
      },
    }),
    {
      // bumped → forces a clean reset (old seed contained admin/autorite demos)
      name: "crise-auth-v3",
      partialize: (s) => ({ session: s.session, knownUsers: s.knownUsers }),
    },
  ),
);
