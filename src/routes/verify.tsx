import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { DashboardHeader } from "@/components/dashboard-header";
import { SiteFooter } from "@/components/site-footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Award, CheckCircle2, XCircle, Loader2, ShieldCheck, Download } from "lucide-react";
import { CertificateView } from "@/components/certificate-view";
import { useAuth } from "@/hooks/use-auth";
import { downloadCertificatePDF } from "@/lib/pdf";

export const Route = createFileRoute("/verify")({
  component: VerifyPage,
});

function VerifyPage() {
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null | "notfound">(null);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    const { data } = await supabase.from("certificates").select("*, internship:internships(location, work_mode)").eq("cert_code", code.trim().toUpperCase()).maybeSingle();
    setLoading(false);
    setResult(data ?? "notfound");
  };

  return (
    <div className="min-h-screen">
      {user ? <DashboardHeader /> : <SiteHeader />}
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/20"><ShieldCheck className="h-5 w-5 text-accent" /></div>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Verify a certificate</h1>
            <p className="text-sm text-muted-foreground">Enter a certificate code (e.g. CERT-ABC123) to instantly verify authenticity.</p>
          </div>
        </div>

        <form onSubmit={search} className="surface-card flex flex-col gap-4 p-6 md:flex-row md:items-end">
          <div className="flex-1">
            <Label className="mb-1.5 block">Certificate code</Label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CERT-XXXXXXXX" className="uppercase" />
          </div>
          <Button type="submit" size="lg" disabled={loading} className="rounded-full px-6">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Verify
          </Button>
        </form>

        {result === "notfound" && (
          <div className="surface-card mt-6 flex items-center gap-3 border-destructive/40 bg-destructive/5 p-6">
            <XCircle className="h-5 w-5 text-destructive" />
            <div>
              <div className="font-semibold">Not verified</div>
              <div className="text-sm text-muted-foreground">No certificate found with this code.</div>
            </div>
          </div>
        )}

        {result && result !== "notfound" && (
          <div className="mt-8 space-y-4">
            <div className="surface-card flex items-center justify-between gap-3 border-accent/40 bg-accent/5 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <div>
                  <div className="font-semibold">Verified authentic</div>
                  <div className="text-sm text-muted-foreground">Issued on {new Date(result.issued_at).toLocaleDateString()} — hash {result.verification_hash.slice(0, 12)}...</div>
                </div>
              </div>
              <Button onClick={() => downloadCertificatePDF(result)} size="sm" className="bg-[#2E5BFF] hover:bg-[#1D4ED8] text-white">
                <Download className="mr-1.5 h-4 w-4" /> Download PDF
              </Button>
            </div>
            <CertificateView cert={result} />
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
