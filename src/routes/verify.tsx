import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { DashboardLayout } from "@/components/dashboard-layout";
import { SiteFooter } from "@/components/site-footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, ShieldCheck, Download } from "lucide-react";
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

  const Content = (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
      <div className="mb-12 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-yellow shadow-sm border border-brand-dark/5">
          <ShieldCheck className="h-10 w-10 text-brand-dark" />
        </div>
        <h1 className="font-serif italic text-4xl md:text-5xl font-bold text-brand-dark mb-4 tracking-tight">Verify a certificate</h1>
        <p className="text-brand-dark/60 max-w-lg mx-auto text-lg leading-relaxed">
          Enter a certificate code to instantly verify its authenticity and view the credentials.
        </p>
      </div>

      <form onSubmit={search} className="relative max-w-2xl mx-auto flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Input 
            value={code} 
            onChange={(e) => setCode(e.target.value)} 
            placeholder="e.g. CERT-ABC123" 
            className="w-full h-14 pl-6 pr-4 rounded-full border-brand-dark/20 bg-white shadow-sm text-lg uppercase focus-visible:ring-brand-yellow placeholder:normal-case font-medium transition-all" 
          />
        </div>
        <Button type="submit" disabled={loading} className="h-14 rounded-full bg-brand-dark text-brand-yellow hover:bg-brand-dark/90 px-8 text-base font-bold shadow-md transition-all">
          {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ShieldCheck className="mr-2 h-5 w-5" />}
          Verify Now
        </Button>
      </form>

      {result === "notfound" && (
        <div className="mt-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="rounded-3xl border border-red-500/20 bg-red-50 p-8 flex items-center gap-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-600 shrink-0">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-900">Not Verified</h3>
              <p className="text-red-700/80 mt-1">We couldn't find a certificate matching that code. Please check the code and try again.</p>
            </div>
          </div>
        </div>
      )}

      {result && result !== "notfound" && (
        <div className="mt-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="rounded-3xl border border-brand-dark/10 bg-white p-8 md:p-10 shadow-xl relative overflow-hidden">
            {/* Top accent bar */}
            <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
            
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-600 shrink-0 border border-green-500/20">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-brand-dark">Verified Authentic</h2>
                  <p className="text-sm font-medium text-brand-dark/50 mt-1 uppercase tracking-wider">
                    ID: {result.cert_code}
                  </p>
                </div>
              </div>
              
              <Button onClick={() => downloadCertificatePDF(result)} className="rounded-full bg-brand-yellow text-brand-dark hover:bg-brand-yellow/90 font-bold px-6 shadow-sm border border-brand-dark/5 w-full md:w-auto">
                <Download className="mr-2 h-4 w-4" /> Download PDF
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-brand-dark/[0.02] rounded-2xl p-6 border border-brand-dark/5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark/40 mb-1.5">Issued To</div>
                <div className="text-lg font-bold text-brand-dark leading-tight">{result.student_name}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark/40 mb-1.5">Company</div>
                <div className="text-lg font-bold text-brand-dark leading-tight">{result.company_name}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark/40 mb-1.5">Role / Position</div>
                <div className="text-base font-semibold text-brand-dark/80 leading-tight">{result.position}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-brand-dark/40 mb-1.5">Issue Date</div>
                <div className="text-base font-semibold text-brand-dark/80 leading-tight">
                  {new Date(result.issued_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );

  if (user) {
    return <DashboardLayout>{Content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <SiteHeader />
      {Content}
      <SiteFooter />
    </div>
  );
}
