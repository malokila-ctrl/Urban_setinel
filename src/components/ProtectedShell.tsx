import { useEffect, type ReactNode } from "react";
import { useNavigate, useLocation } from "@tanstack/react-router";
import { useAuthStore } from "@/stores/auth";
import { AppLayout } from "./AppLayout";
import type { UserRole } from "@/types/domain";

/**
 * Client-side guard. Renders children inside AppLayout when the user is
 * authenticated and has the required role; otherwise redirects.
 *
 * Hierarchy (highest first): super_admin > admin > autorite > citoyen.
 * `requireRole="admin"` therefore admits both `admin` AND `super_admin`.
 */
const ROLE_RANK: Record<UserRole, number> = {
  citoyen: 0,
  autorite: 1,
  admin: 2,
  super_admin: 3,
};

export function ProtectedShell({
  children,
  requireRole,
}: {
  children: ReactNode;
  requireRole?: "autorite" | "admin" | "super_admin";
}) {
  const session = useAuthStore((s) => s.session);
  const navigate = useNavigate();
  const location = useLocation();

  const hasAccess =
    !!session && (!requireRole || ROLE_RANK[session.user.role] >= ROLE_RANK[requireRole]);

  useEffect(() => {
    if (!session) {
      navigate({ to: "/login", search: { redirect: location.pathname } });
    } else if (!hasAccess) {
      navigate({ to: "/dashboard" });
    }
  }, [session, hasAccess, navigate, location.pathname]);

  if (!session || !hasAccess) return null;
  return <AppLayout>{children}</AppLayout>;
}
