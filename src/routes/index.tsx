import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Award, Briefcase, CheckCircle2, FileCheck, ShieldCheck, Sparkles, Users, Lock, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { AdminDashboard } from "./admin";

export const Route = createFileRoute("/")({
  component: MainIndex,
});

function MainIndex() {
  const { user, profile, loading } = useAuth();
  const [isAdminSubdomain, setIsAdminSubdomain] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hostname = window.location.hostname;
      const searchParams = new URLSearchParams(window.location.search);
      const isSub = hostname.startsWith("admin.") || searchParams.get("subdomain") === "admin" || searchParams.get("admin") === "true";
      setIsAdminSubdomain(isSub);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isAdminSubdomain) {
    if (user && profile?.role === "admin") {
      return <AdminDashboard />;
    }
    return <AdminAuthPortal user={user} profile={profile} />;
  }

  return <Landing />;
}

function AdminAuthPortal({ user, profile }: { user: any; profile: any }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
      setSigningIn(false);
      return;
    }

    // Retrieve profile to confirm role
    const { data: pData } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (pData?.role !== "admin") {
      toast.error("Access denied. You must be an administrator.");
      await supabase.auth.signOut();
      setSigningIn(false);
      return;
    }

    toast.success("Welcome back, Administrator.");
    setSigningIn(false);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully.");
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight font-display text-white">
          Internly Admin Portal
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Secure access for platform administrators
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 py-8 px-4 border border-slate-800 rounded-3xl shadow-xl sm:px-10">
          {user ? (
            <div className="space-y-6 text-center">
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
                You are logged in as <span className="font-semibold text-white">{profile?.full_name || user.email}</span> ({profile?.role}), which does not have admin privileges.
              </div>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white" asChild>
                  <a href="/">Go to Client Portal</a>
                </Button>
                <Button variant="destructive" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSignIn}>
              <div>
                <Label className="block text-sm font-medium text-slate-300">Admin Email</Label>
                <div className="mt-1">
                  <Input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@internly.vercel.app"
                    className="bg-slate-950 border-slate-800 text-white focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <Label className="block text-sm font-medium text-slate-300">Password</Label>
                <div className="mt-1">
                  <Input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-slate-950 border-slate-800 text-white focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <Button
                  type="submit"
                  disabled={signingIn}
                  className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold h-11"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin text-slate-950" />
                      Authenticating...
                    </>
                  ) : (
                    "Access Admin Console"
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 pt-20 lg:grid-cols-2 lg:items-center lg:pt-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
              <Sparkles className="h-3 w-3 text-accent" />
              Trusted by students and recruiters worldwide
            </div>
            <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
              Where careers <span className="font-serif italic text-muted-foreground">quietly</span>{" "}
              <span className="gradient-text">begin.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              A modern internship portal built for serious talent and serious companies.
              Apply in one click, receive verifiable offer letters, and earn certificates
              that anyone can verify in seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 gap-2 rounded-full px-6">
                <Link to="/internships">Browse internships <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-6">
                <Link to="/auth">Post as recruiter</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" /> Free for students</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" /> Verifiable credentials</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" /> Zero fluff</div>
            </div>
          </div>

          {/* Visual card */}
          <div className="relative">
            <div className="surface-card relative overflow-hidden rounded-3xl p-8 shadow-[var(--shadow-lift)]">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Offer letter</div>
                  <div className="mt-1 font-display text-2xl font-semibold">Software Engineering Intern</div>
                </div>
                <div className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent">Verified</div>
              </div>
              <div className="rounded-2xl border border-border bg-surface-muted/60 p-6 font-serif text-[15px] leading-relaxed">
                <p className="text-muted-foreground italic">"Dear Alex, we are delighted to extend an offer for a summer internship at Northwind Labs, starting June 3rd. Your acceptance completes this offer digitally, no printouts required..."</p>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-4 text-xs">
                <Stat label="Stipend" value="$4,800/mo" />
                <Stat label="Duration" value="12 weeks" />
                <Stat label="Code" value="OFR-A7C4X9" />
              </div>
            </div>
            <div className="absolute -bottom-6 -right-6 hidden rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-elegant)] md:block">
              <div className="flex items-center gap-2 text-sm font-medium"><Award className="h-4 w-4 text-accent" /> Certificate ready</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-bold tracking-tight">Everything you need. Nothing you don't.</h2>
          <p className="mt-4 text-muted-foreground">An end-to-end internship workflow that respects your time.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Briefcase} title="Curated postings" desc="Real internships from real companies. Search by role, location, skills, and stipend." />
          <Feature icon={Users} title="Two-sided flow" desc="Dedicated dashboards for students and recruiters. No context switching." />
          <Feature icon={FileCheck} title="Digital offer letters" desc="Generate polished offer letters with a unique code. Students accept in one click." />
          <Feature icon={Award} title="Signed certificates" desc="Issue completion certificates upon internship end. Every one comes with a public URL." />
          <Feature icon={ShieldCheck} title="Public verification" desc="Any recruiter or institution can verify credentials in seconds using a certificate code." />
          <Feature icon={Sparkles} title="Built to last" desc="Row-level security, role separation, and a design system meant for scale." />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="surface-card overflow-hidden rounded-3xl bg-primary p-12 text-primary-foreground">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="text-4xl font-bold tracking-tight">Ready when you are.</h2>
              <p className="mt-3 text-primary-foreground/70">Whether you're hiring your next intern or landing your first role — start in under a minute.</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Button asChild size="lg" variant="secondary" className="h-12 rounded-full px-6"><Link to="/auth">I'm a student</Link></Button>
              <Button asChild size="lg" className="h-12 rounded-full bg-accent px-6 text-accent-foreground hover:bg-accent/90"><Link to="/auth">I'm a recruiter</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: typeof Briefcase; title: string; desc: string }) {
  return (
    <div className="surface-card p-6 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 text-accent">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display font-semibold">{value}</div>
    </div>
  );
}
