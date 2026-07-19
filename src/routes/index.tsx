import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Award, Lock, Loader2, MonitorPlay, Laptop, Headset, Video } from "lucide-react";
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
    <div className="min-h-screen bg-white">
      <SiteHeader />

      {/* Hero Section */}
      <section className="bg-brand-yellow pt-12 pb-24 px-6 rounded-b-[3rem] relative z-10 -mt-[80px] pt-[80px]">
        <div className="mx-auto max-w-7xl pt-8 lg:pt-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-7xl lg:text-[5rem] font-display font-medium text-brand-dark leading-[1.1] tracking-tight">
                Launch your<br />
                <span className="inline-flex items-center justify-center bg-brand-dark text-white rounded-full px-8 py-2 pb-3 mt-3 mb-2 leading-none relative">
                  Career
                  <svg className="absolute -top-4 -right-6 h-8 w-8 text-brand-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </span>
                <br />Faster
              </h1>
            </div>
            
            <div className="lg:pl-8 flex flex-col items-start lg:mt-8">
              <p className="text-brand-dark/80 font-medium max-w-[320px] text-[15px] leading-relaxed mb-8">
                A modern platform for serious talent. Find internships, stay updated with tech news, and grow your career.
              </p>
              <Button asChild className="rounded-full bg-transparent border-2 border-brand-dark text-brand-dark hover:bg-brand-dark hover:text-white px-7 h-12 text-sm font-bold tracking-wide transition-all">
                <Link to="/internships">Browse Internships <ArrowRight className="ml-2 h-4 w-4 -rotate-45" /></Link>
              </Button>
            </div>
          </div>
          
          {/* Hero Illustration */}
          <div className="mt-20 relative w-full max-w-5xl mx-auto flex justify-center">
             <img src="/hero_illustration.png" alt="Hero Illustration" className="w-full max-w-4xl object-contain drop-shadow-sm mix-blend-multiply" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto relative z-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border/40 text-center">
          <Stat value="50k+" label="Active Students" />
          <Stat value="1k+" label="Top Companies" />
          <Stat value="5k+" label="Internships" />
          <Stat value="10k+" label="Offers Sent" />
        </div>
      </section>

      {/* Smart Education Section */}
      <section className="bg-brand-beige py-24 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
           <div className="flex justify-center lg:justify-end pr-8 relative">
              <img src="/secondary_illustration.png" alt="Smart Education" className="w-full max-w-lg object-contain mix-blend-multiply" />
           </div>
           
           <div className="max-w-xl">
             <h2 className="text-4xl md:text-5xl lg:text-[3.5rem] font-display font-medium text-brand-dark leading-[1.1] tracking-tight mb-8">
               Stay Ahead<br />
               <span className="relative inline-block mt-3 mb-3">
                 <span className="relative z-10 px-4">With Tech</span>
                 <span className="absolute inset-0 border-[3px] border-brand-yellow rounded-[100%] -rotate-3 z-0"></span>
               </span>
               {" "}News &<br />
               Insights
             </h2>
             <p className="text-brand-dark/60 leading-relaxed text-[15px] font-medium max-w-md">
               Get the latest tech news, industry trends, and insights delivered alongside the best internship opportunities to help you stand out.
             </p>
           </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-brand-dark rounded-[2rem] p-10 flex flex-col justify-between items-start text-white shadow-xl min-h-[360px]">
             <div>
                <h3 className="text-4xl lg:text-[2.5rem] font-display font-medium leading-[1.1] mb-2 tracking-tight">
                  Our <span className="font-serif italic text-brand-yellow text-4xl">Features</span><br />
                  Special For you
                </h3>
             </div>
             <Button className="rounded-full bg-brand-yellow text-brand-dark hover:bg-brand-yellow/90 px-7 h-12 text-sm font-bold tracking-wide mt-12 transition-all">
               See All Features <ArrowRight className="ml-2 h-4 w-4 -rotate-45" />
             </Button>
          </div>
          
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
             <FeatureCard 
               icon={<Award strokeWidth={1.5} className="w-7 h-7" />}
               title="Top Internships" 
               desc="Discover exclusive internships from top tech companies worldwide and apply easily."
               bgColor="bg-white border-brand-dark/10 shadow-sm"
             />
             <FeatureCard 
               icon={<MonitorPlay strokeWidth={1.5} className="w-7 h-7" />}
               title="Tech News & Trends" 
               desc="Stay updated with the latest in technology, programming, and AI."
               bgColor="bg-white border-brand-dark/10 shadow-sm"
             />
             <FeatureCard 
               icon={<Headset strokeWidth={1.5} className="w-7 h-7" />}
               title="Easy Applications" 
               desc="Apply to your dream roles with a single click using your comprehensive profile."
               bgColor="bg-white border-brand-dark/10 shadow-sm"
             />
             <FeatureCard 
               icon={<Video strokeWidth={1.5} className="w-7 h-7" />}
               title="Career Resources" 
               desc="Access guides, interview prep, and tools designed to boost your professional growth."
               bgColor="bg-white border-brand-dark/10 shadow-sm"
             />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="text-4xl md:text-5xl font-display font-bold text-brand-dark mb-3 tracking-tight">{value}</div>
      <div className="text-xs font-semibold text-brand-dark/40 uppercase tracking-widest">{label}</div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, bgColor }: { icon: React.ReactNode, title: string, desc: string, bgColor: string }) {
  return (
    <div className={`${bgColor} rounded-[2rem] p-8 hover:-translate-y-1 transition-transform border border-transparent flex flex-col items-start`}>
       <div className="w-14 h-14 rounded-2xl bg-brand-yellow/20 flex items-center justify-center text-brand-dark mb-8">
         {icon}
       </div>
       <h4 className="text-xl font-display font-semibold text-brand-dark mb-3">{title}</h4>
       <p className="text-brand-dark/50 text-sm leading-relaxed font-medium">{desc}</p>
    </div>
  );
}
