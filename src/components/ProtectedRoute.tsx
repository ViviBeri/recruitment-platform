import { useEffect, type ReactNode } from "react";
import { useAuth } from "../lib/AuthProvider";
import { protectedRouteDecision } from "../lib/routeGuard";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const requestedPath = window.location.hash.startsWith("#/") ? window.location.hash.slice(1) : "/account/profile";
  const decision = protectedRouteDecision(Boolean(session?.user), requestedPath);

  useEffect(() => {
    if (!loading && decision.kind === "redirect") window.location.hash = decision.hash;
  }, [loading, decision]);

  if (loading) return <p role="status">Restoring your session…</p>;
  if (!session?.user) return <p role="status">Sign in required. Redirecting…</p>;
  return <>{children}</>;
}
