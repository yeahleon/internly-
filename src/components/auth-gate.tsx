import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader } from "@/components/site-header";
import { Loader2 } from "lucide-react";

export function AuthGate({ children, requireRole }: { children: React.ReactNode; requireRole?: "student" | "recruiter" | "admin" }) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <div className="grid place-items-center py-32"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      </div>
    );
  }

  if (requireRole && profile && profile.role !== requireRole && profile.role !== "admin") {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <div className="mx-auto max-w-lg px-6 py-24 text-center">
          <h1 className="font-display text-2xl font-bold">Not authorized</h1>
          <p className="mt-2 text-muted-foreground">This page is only accessible to {requireRole}s.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
