import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Briefcase, GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"student" | "recruiter">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [org, setOrg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
    navigate({ to: "/dashboard" });
  };

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
          role,
          ...(role === "recruiter" ? { company_name: org } : { university: org }),
        },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-brand-beige">
      <div className="mx-auto grid min-h-screen max-w-7xl px-6 py-10 lg:grid-cols-2 lg:gap-16">
        {/* Left brand panel */}
        <div className="hidden flex-col justify-between rounded-3xl bg-brand-yellow p-10 text-brand-dark lg:flex shadow-sm border border-brand-dark/5">
          <Link to="/" className="flex items-center select-none">
            <span className="font-serif text-[32px] italic font-semibold tracking-tight text-brand-dark">
              internly.
            </span>
          </Link>
          <div>
            <h2 className="font-serif text-6xl italic leading-tight mb-2">
              "The best <span className="not-italic font-display font-semibold">career</span> starts here."
            </h2>
            <p className="mt-6 text-base font-medium text-brand-dark/70">Join thousands of students and recruiters building the future together.</p>
          </div>
          <div className="text-sm font-medium text-brand-dark/50">© {new Date().getFullYear()} Internly</div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-brand-dark/5">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-brand-dark/50 hover:text-brand-dark lg:hidden">
              ← Back to Home
            </Link>
            <h1 className="font-display text-3xl font-bold tracking-tight text-brand-dark">Welcome back</h1>
            <p className="mt-2 text-sm font-medium text-brand-dark/50">Sign in to your account or create a new one.</p>

            <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")} className="mt-8">
              <TabsList className="grid w-full grid-cols-2 bg-brand-beige border border-brand-dark/5 rounded-xl p-1">
                <TabsTrigger value="signin" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-dark font-medium">Sign in</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-brand-dark font-medium">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-6">
                <form onSubmit={signIn} className="space-y-5">
                  <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required className="border-brand-dark/10 focus-visible:ring-brand-yellow" />
                  <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required className="border-brand-dark/10 focus-visible:ring-brand-yellow" />
                  <Button type="submit" disabled={loading} className="w-full bg-brand-dark text-white hover:bg-black rounded-xl h-11 font-semibold mt-2" size="lg">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign in
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-6">
                <form onSubmit={signUp} className="space-y-5">
                  <Field label="Full name" value={fullName} onChange={setFullName} placeholder="Jane Doe" required className="border-brand-dark/10 focus-visible:ring-brand-yellow" />
                  <Field
                    label="University / School"
                    value={org}
                    onChange={setOrg}
                    placeholder="MIT"
                    required
                    className="border-brand-dark/10 focus-visible:ring-brand-yellow"
                  />
                  <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required className="border-brand-dark/10 focus-visible:ring-brand-yellow" />
                  <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" required className="border-brand-dark/10 focus-visible:ring-brand-yellow" />
                  <Button type="submit" disabled={loading} className="w-full bg-brand-dark text-white hover:bg-black rounded-xl h-11 font-semibold mt-2" size="lg">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <div>
      <Label className="mb-1.5 block font-medium text-brand-dark">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}
