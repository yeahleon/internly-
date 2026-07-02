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
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-7xl px-6 py-10 lg:grid-cols-2 lg:gap-16">
        {/* Left brand panel */}
        <div className="hidden flex-col justify-between rounded-3xl bg-primary p-10 text-primary-foreground lg:flex">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-foreground/10">
              <Briefcase className="h-4 w-4" />
            </span>
            Internly
          </Link>
          <div>
            <h2 className="font-serif text-5xl italic leading-tight">
              "The best career opportunities <span className="not-italic font-display">start</span> with the right first step."
            </h2>
            <p className="mt-6 text-sm text-primary-foreground/60">Join thousands of students and recruiters building the future together.</p>
          </div>
          <div className="text-xs text-primary-foreground/50">© {new Date().getFullYear()} Internly</div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:hidden">
              ← Back
            </Link>
            <h1 className="font-display text-3xl font-bold tracking-tight">Welcome to Internly</h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to your account or create a new one.</p>

            <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")} className="mt-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-6">
                <form onSubmit={signIn} className="space-y-4">
                  <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required />
                  <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required />
                  <Button type="submit" disabled={loading} className="w-full" size="lg">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign in
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-6">
                <form onSubmit={signUp} className="space-y-4">
                  <div>
                    <Label className="mb-2 block">I am a</Label>
                    <RadioGroup value={role} onValueChange={(v) => setRole(v as "student" | "recruiter")} className="grid grid-cols-2 gap-3">
                      <RoleTile value="student" label="Student" desc="Find & apply" icon={GraduationCap} active={role === "student"} />
                      <RoleTile value="recruiter" label="Recruiter" desc="Post & hire" icon={Briefcase} active={role === "recruiter"} />
                    </RadioGroup>
                  </div>
                  <Field label="Full name" value={fullName} onChange={setFullName} placeholder="Jane Doe" required />
                  <Field
                    label={role === "recruiter" ? "Company name" : "University / School"}
                    value={org}
                    onChange={setOrg}
                    placeholder={role === "recruiter" ? "Northwind Labs" : "MIT"}
                    required
                  />
                  <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required />
                  <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" required />
                  <Button type="submit" disabled={loading} className="w-full" size="lg">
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
      <Label className="mb-1.5 block">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}

function RoleTile({ value, label, desc, icon: Icon, active }: { value: string; label: string; desc: string; icon: typeof Briefcase; active: boolean }) {
  return (
    <label className={`cursor-pointer rounded-xl border p-4 transition-all ${active ? "border-primary bg-accent/10" : "border-border hover:border-foreground/30"}`}>
      <RadioGroupItem value={value} className="sr-only" />
      <Icon className={`h-5 w-5 ${active ? "text-accent" : "text-muted-foreground"}`} />
      <div className="mt-2 font-display font-semibold">{label}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </label>
  );
}
