import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AuthGate } from "@/components/auth-gate";
import { DashboardHeader } from "@/components/dashboard-header";
import { useAuth } from "@/hooks/use-auth";
import { 
  Briefcase, FileText, Award, PlusCircle, Users, Sparkles, 
  User, GraduationCap, Phone, Mail, Pencil, MapPin, 
  Calendar, Globe, CheckCircle2, AlertCircle, ArrowRight, Download, Sparkle 
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  component: () => <AuthGate><Dashboard /></AuthGate>,
});

function Dashboard() {
  const { profile, user, isStudent, isRecruiter } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50/50">
      <DashboardHeader />
      <div className="mx-auto max-w-7xl px-6 py-10">
        
        {/* Main Dashboard Layout Grid */}
        {isStudent && <StudentDashboard userId={user!.id} profile={profile} />}
        {isRecruiter && <RecruiterDashboard userId={user!.id} profile={profile} />}
        
      </div>
    </div>
  );
}

/* ==========================================================================
   STUDENT DASHBOARD
   ========================================================================== */
function StudentDashboard({ userId, profile }: { userId: string; profile: any }) {
  const [profileOpen, setProfileOpen] = useState(false);

  // Stats / Counters
  const { data: apps = [] } = useQuery({
    queryKey: ["stu-apps", userId],
    queryFn: async () => (await supabase.from("applications").select("*, internships(*)").eq("student_id", userId).order("created_at", { ascending: false })).data ?? [],
  });
  const { data: offers = [] } = useQuery({
    queryKey: ["stu-offers", userId],
    queryFn: async () => (await supabase.from("offer_letters").select("*").eq("student_id", userId).order("issued_at", { ascending: false })).data ?? [],
  });
  const { data: certs = [] } = useQuery({
    queryKey: ["stu-certs", userId],
    queryFn: async () => (await supabase.from("certificates").select("*").eq("student_id", userId).order("issued_at", { ascending: false })).data ?? [],
  });

  // Recommended active internships list
  const { data: recommended = [], isLoading: recsLoading } = useQuery({
    queryKey: ["recommended-internships"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(3);
      if (error) throw error;
      return data ?? [];
    },
  });

  // Checklist counts
  const skillsMissing = !profile?.skills || profile.skills.length === 0;
  const profileIncomplete = !profile?.bio || !profile?.phone || !profile?.university;
  const todoCount = (skillsMissing ? 1 : 0) + (profileIncomplete ? 1 : 0) + 1; // Always show experience missing as 1

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      
      {/* Left Sidebar Column - To-Do Checklist & Resume Summary */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* To-Do Checklist (Competitor Style) */}
        <div className="surface-card p-5 border border-border/80 shadow-[var(--shadow-lift)] bg-card rounded-3xl">
          <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
            <h3 className="font-display font-bold text-sm tracking-tight text-slate-800">To-do list ({todoCount})</h3>
            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 rounded px-1.5 py-0.5 uppercase tracking-wide">
              Action Required
            </span>
          </div>

          <div className="space-y-4">
            {/* Download App checklist */}
            <div className="flex items-start gap-3 text-xs leading-relaxed">
              <div className="p-1 rounded-lg bg-teal-50 text-teal-600 shrink-0"><CheckCircle2 className="h-4 w-4" /></div>
              <div>
                <p className="font-semibold text-slate-800">Explore Internly Mobile</p>
                <p className="text-muted-foreground mt-0.5">Quick notifications on employer status changes.</p>
              </div>
            </div>

            {/* Skills missing checklist */}
            <button 
              onClick={() => setProfileOpen(true)}
              className="flex items-start text-left gap-3 text-xs leading-relaxed w-full hover:bg-slate-50 p-1.5 -m-1.5 rounded-xl transition-colors"
            >
              <div className={`p-1 rounded-lg shrink-0 ${skillsMissing ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"}`}>
                {skillsMissing ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{skillsMissing ? "Skills missing" : "Skills added"}</p>
                <p className="text-muted-foreground mt-0.5">{skillsMissing ? "Add core technical skills to stand out." : "Your expertise is visible to hiring companies."}</p>
              </div>
            </button>

            {/* Experience missing checklist */}
            <button 
              onClick={() => setProfileOpen(true)}
              className="flex items-start text-left gap-3 text-xs leading-relaxed w-full hover:bg-slate-50 p-1.5 -m-1.5 rounded-xl transition-colors"
            >
              <div className="p-1 rounded-lg bg-amber-50 text-amber-600 shrink-0"><AlertCircle className="h-4 w-4" /></div>
              <div>
                <p className="font-semibold text-slate-800">Experience missing</p>
                <p className="text-muted-foreground mt-0.5">Add relevant academic or work projects to your resume profile.</p>
              </div>
            </button>
          </div>
        </div>

        {/* Dynamic Profile Card Sidebar */}
        <ProfileCard profile={profile} onEdit={() => setProfileOpen(true)} />
      </div>

      {/* Right Content Column - Greeting, Recommended Internships & Tracker */}
      <div className="lg:col-span-3 space-y-8">
        
        {/* Greetings */}
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Hi, {profile?.full_name ? profile.full_name.split(" ")[0] : "Student"}! 👋
          </h1>
          <p className="text-slate-500 mt-1.5 font-medium text-base">Let's help you land your dream career.</p>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 grid-cols-3">
          <Link to="/my/applications" className="surface-card p-5 border border-border/80 shadow-sm bg-card transition-all hover:shadow-[var(--shadow-lift)] hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Applications</span>
              <FileText className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">{apps.length}</div>
          </Link>
          <Link to="/my/offers" className="surface-card p-5 border border-border/80 shadow-sm bg-card transition-all hover:shadow-[var(--shadow-lift)] hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Offers</span>
              <Sparkles className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">{offers.length}</div>
          </Link>
          <Link to="/my/certificates" className="surface-card p-5 border border-border/80 shadow-sm bg-card transition-all hover:shadow-[var(--shadow-lift)] hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Certificates</span>
              <Award className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">{certs.length}</div>
          </Link>
        </div>

        {/* Trending / Recommended Jobs section (Internshala Style) */}
        <div>
          <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
            <h2 className="font-display font-bold text-xl text-slate-900 tracking-tight flex items-center gap-1.5">
              Recommended for you <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full font-sans">Active</span>
            </h2>
            <Link to="/internships" className="text-xs font-semibold text-accent hover:underline flex items-center gap-0.5">
              Browse all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recsLoading ? (
            <div className="py-12 text-center text-muted-foreground">Fetching recommendations...</div>
          ) : recommended.length === 0 ? (
            <div className="surface-card py-10 text-center text-muted-foreground border border-dashed rounded-3xl">
              No internships active at this moment. Check back soon!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {recommended.map((i: any) => (
                <div key={i.id} className="surface-card p-5 border border-border/85 shadow-sm bg-card hover:shadow-md transition-shadow relative flex flex-col justify-between min-h-[220px]">
                  <div>
                    {/* Badge */}
                    <div className="flex items-center gap-1 text-[10px] font-bold text-teal-600 uppercase tracking-wide mb-2.5">
                      <Sparkle className="h-3.5 w-3.5 shrink-0 fill-teal-600" /> Actively Hiring
                    </div>
                    {/* Role / Company */}
                    <h3 className="font-display font-bold text-base text-slate-900 tracking-tight leading-snug line-clamp-1">{i.title}</h3>
                    <p className="text-xs text-muted-foreground font-semibold mt-0.5">{i.company}</p>

                    {/* Meta info list */}
                    <div className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {i.location} ({i.work_mode})</div>
                      {i.stipend && <div className="flex items-center gap-1.5">💵 {i.stipend}</div>}
                      {i.duration && <div className="flex items-center gap-1.5">⏱️ {i.duration}</div>}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-3 flex justify-end">
                    <Link to="/internships/$id" params={{ id: i.id }} className="text-xs font-bold text-accent hover:text-accent-foreground hover:underline flex items-center gap-0.5">
                      View details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dashboard Recent Activity lists */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Applications list */}
          <div className="surface-card p-6 bg-card border border-border/80 shadow-sm rounded-3xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="font-display text-lg font-bold text-slate-800">Recent Applications</h2>
              <Link to="/my/applications" className="text-xs text-muted-foreground hover:text-foreground">View all</Link>
            </div>
            {apps.length === 0 ? (
              <EmptyState msg="No applications submitted." cta={{ label: "Browse Internships", href: "/internships" }} />
            ) : (
              <ul className="divide-y divide-border">
                {apps.slice(0, 4).map((a: any) => (
                  <li key={a.id} className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-slate-800 text-sm">{a.internships?.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{a.internships?.company}</div>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Offers list */}
          <div className="surface-card p-6 bg-card border border-border/80 shadow-sm rounded-3xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="font-display text-lg font-bold text-slate-800">Pending Offers</h2>
              <Link to="/my/offers" className="text-xs text-muted-foreground hover:text-foreground">View all</Link>
            </div>
            {offers.filter((o: any) => o.status === "pending").length === 0 ? (
              <EmptyState msg="No pending offers." />
            ) : (
              <ul className="divide-y divide-border">
                {offers.filter((o: any) => o.status === "pending").slice(0, 4).map((o: any) => (
                  <li key={o.id} className="flex items-center justify-between py-3">
                    <div>
                      <div className="font-semibold text-slate-800 text-sm">{o.position}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{o.company_name} · {o.offer_code}</div>
                    </div>
                    <Link to="/my/offers" className="text-xs font-bold text-accent hover:underline">Review →</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>

      {/* Global Student Profile Modal */}
      <ProfileEditModal open={profileOpen} onClose={() => setProfileOpen(false)} profile={profile} userId={userId} />
    </div>
  );
}

/* ==========================================================================
   RECRUITER DASHBOARD
   ========================================================================== */
function RecruiterDashboard({ userId, profile }: { userId: string; profile: any }) {
  const [profileOpen, setProfileOpen] = useState(false);

  // Queries
  const { data: postings = [] } = useQuery({
    queryKey: ["rec-postings", userId],
    queryFn: async () => (await supabase.from("internships").select("*").eq("recruiter_id", userId).order("created_at", { ascending: false })).data ?? [],
  });
  const { data: apps = [] } = useQuery({
    queryKey: ["rec-apps", userId],
    queryFn: async () => {
      const { data: myInts } = await supabase.from("internships").select("id").eq("recruiter_id", userId);
      const ids = (myInts ?? []).map((i: any) => i.id);
      if (ids.length === 0) return [];
      return (await supabase.from("applications").select("*, internships(title, company), profiles!student_id(full_name, email, university)").in("internship_id", ids).order("created_at", { ascending: false })).data ?? [];
    },
  });

  const stats = [
    { label: "Active postings", value: postings.filter((p: any) => p.is_active).length, href: "/recruiter/postings" as const, icon: Briefcase },
    { label: "Applications received", value: apps.length, href: "/recruiter/applications" as const, icon: Users },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      {/* Left Sidebar Recruiter Info Card */}
      <div className="lg:col-span-1 space-y-6">
        {/* Recruiter To-do Card */}
        <div className="surface-card p-5 border border-border/80 shadow-[var(--shadow-lift)] bg-card rounded-3xl">
          <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
            <h3 className="font-display font-bold text-sm tracking-tight text-slate-800">Recruiter To-Do</h3>
            <span className="text-[9px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 rounded px-1.5 py-0.5 uppercase tracking-wide">
              Manage Portal
            </span>
          </div>

          <div className="space-y-4">
            <Link to="/recruiter/new" className="flex items-center gap-3 text-xs leading-relaxed w-full hover:bg-slate-50 p-2 rounded-xl transition-colors">
              <div className="p-1 rounded-lg bg-teal-50 text-teal-600 shrink-0"><PlusCircle className="h-4 w-4" /></div>
              <div>
                <p className="font-semibold text-slate-800">Post new job</p>
                <p className="text-muted-foreground mt-0.5">Share new internships.</p>
              </div>
            </Link>

            <Link to="/recruiter/applications" className="flex items-center gap-3 text-xs leading-relaxed w-full hover:bg-slate-50 p-2 rounded-xl transition-colors">
              <div className="p-1 rounded-lg bg-indigo-50 text-indigo-600 shrink-0"><Users className="h-4 w-4" /></div>
              <div>
                <p className="font-semibold text-slate-800">Review candidates</p>
                <p className="text-muted-foreground mt-0.5">Issue offers and review resumes.</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Dynamic Profile Card Sidebar */}
        <ProfileCard profile={profile} onEdit={() => setProfileOpen(true)} />
      </div>

      {/* Right Main Recruiter Section */}
      <div className="lg:col-span-3 space-y-8">
        
        {/* Recruiter Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Hi, {profile?.full_name ? profile.full_name.split(" ")[0] : "Recruiter"}! 👋
            </h1>
            <p className="text-slate-500 mt-1.5 font-medium text-base">Manage your active candidate pool and positions.</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Link to="/recruiter/new" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm">
              <PlusCircle className="h-4 w-4" /> Post Internship
            </Link>
            <Link to="/recruiter/certificates" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm">
              <Award className="h-4 w-4" /> Issue Certificate
            </Link>
          </div>
        </div>

        {/* Recruiter Stats Row */}
        <div className="grid gap-4 md:grid-cols-2">
          {stats.map((s) => (
            <Link key={s.label} to={s.href} className="surface-card p-6 border border-border/80 bg-card shadow-sm hover:shadow-[var(--shadow-lift)] transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{s.label}</span>
                <s.icon className="h-4 w-4 text-accent" />
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-slate-950">{s.value}</div>
            </Link>
          ))}
        </div>

        {/* Recruiter Applications Card */}
        <div className="surface-card p-6 bg-card border border-border/80 shadow-sm rounded-3xl">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
            <h2 className="font-display text-lg font-bold text-slate-800">Recent Applications Received</h2>
            <Link to="/recruiter/applications" className="text-xs text-muted-foreground hover:text-foreground font-semibold">Manage applications</Link>
          </div>
          {apps.length === 0 ? (
            <EmptyState msg="No applications received yet. Try posting a new opening." cta={{ label: "Post New", href: "/recruiter/new" }} />
          ) : (
            <ul className="divide-y divide-border">
              {apps.slice(0, 5).map((a: any) => (
                <li key={a.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">{a.profiles?.full_name || a.profiles?.email}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Applied for {a.internships?.title}</div>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>

      {/* Recruiter Profile Modal */}
      <ProfileEditModal open={profileOpen} onClose={() => setProfileOpen(false)} profile={profile} userId={userId} />
    </div>
  );
}

/* ==========================================================================
   SIDEBAR RESUME PROFILE CARD
   ========================================================================== */
function ProfileCard({ profile, onEdit }: { profile: any; onEdit: () => void }) {
  if (!profile) return null;
  const isStudent = profile.role === "student";

  return (
    <div className="surface-card overflow-hidden rounded-3xl border border-border/80 shadow-sm transition-all hover:shadow-md bg-card">
      {/* Decorative cover header */}
      <div className="h-16 bg-slate-50 relative" />

      {/* Main card info wrapper */}
      <div className="px-5 pb-5 pt-0 relative">
        {/* User avatar overlapping header */}
        <div className="flex justify-between items-end mb-3">
          <div className="mt-[-28px] relative">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-600 text-white font-display font-bold text-xl border-2 border-card shadow-sm uppercase">
              {profile.full_name ? profile.full_name[0] : (profile.email ? profile.email[0] : "?")}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 text-[10px] font-bold text-accent hover:text-accent-foreground hover:bg-slate-50 rounded-xl px-2">
            <Pencil className="h-3 w-3 mr-1" /> Edit Profile
          </Button>
        </div>

        {/* User Header Details */}
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-slate-900 tracking-tight leading-tight">{profile.full_name || "Anonymous"}</h2>
          {isStudent && profile.university ? (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{profile.university}</span>
            </div>
          ) : !isStudent && profile.company_name ? (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">Recruiter at {profile.company_name}</span>
            </div>
          ) : null}
        </div>

        {/* Contact info list */}
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate text-slate-700 font-medium">{profile.email}</span>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-700 font-medium">{profile.phone || "No phone contact"}</span>
          </div>
        </div>

        {/* Skills Tag Section */}
        {isStudent && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Core Skills</h3>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {profile.skills.map((s: string) => (
                    <span key={s} className="rounded bg-indigo-50/70 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-100/50 shadow-sm">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-[10px] italic text-slate-400">No skills listed.</p>
              )}
            </div>
            <Link to="/my/resume" className="w-full inline-flex h-9 items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition-all">
              Build / View Resume
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   EDIT PROFILE MODAL
   ========================================================================== */
function ProfileEditModal({ open, onClose, profile, userId }: { open: boolean; onClose: () => void; profile: any; userId: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    university: "",
    phone: "",
    bio: "",
    skills: "",
    company_name: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || "",
        university: profile.university || "",
        phone: profile.phone || "",
        bio: profile.bio || "",
        skills: (profile.skills || []).join(", "),
        company_name: profile.company_name || "",
      });
    }
  }, [profile, open]);

  const isStudent = profile?.role === "student";
  const isRecruiter = profile?.role === "recruiter";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const skillsArray = form.skills
      ? form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name,
        university: isStudent ? form.university : null,
        company_name: isRecruiter ? form.company_name : null,
        phone: form.phone || null,
        bio: form.bio || null,
        skills: skillsArray,
      })
      .eq("id", userId);

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Profile details updated!");
      onClose();
      qc.invalidateQueries();
      router.invalidate();
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Profile Details</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4 py-2">
          <div>
            <Label className="mb-1.5 block">Full Name</Label>
            <Input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="John Doe"
            />
          </div>

          {isStudent && (
            <div>
              <Label className="mb-1.5 block">College / University</Label>
              <Input
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
                placeholder="MIT, Stanford, etc."
              />
            </div>
          )}

          {isRecruiter && (
            <div>
              <Label className="mb-1.5 block">Company Name</Label>
              <Input
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                placeholder="Internly Inc."
              />
            </div>
          )}

          <div>
            <Label className="mb-1.5 block">Phone Number</Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (555) 012-3456"
            />
          </div>

          {isStudent && (
            <div>
              <Label className="mb-1.5 block">Skills (comma separated)</Label>
              <Input
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="React, TypeScript, Node.js"
              />
            </div>
          )}

          <div>
            <Label className="mb-1.5 block">About Me / Summary</Label>
            <Textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Write a brief professional bio..."
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ==========================================================================
   HELPER UTILITY COMPONENTS
   ========================================================================== */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    applied: "bg-muted text-muted-foreground",
    shortlisted: "bg-warning/20 text-warning-foreground",
    offered: "bg-accent/20 text-accent border border-accent/10",
    hired: "bg-success/20 text-success-foreground border border-success/10",
    rejected: "bg-destructive/15 text-destructive",
    pending: "bg-warning/20 text-warning-foreground",
    accepted: "bg-success/20 text-success-foreground border border-success/10",
    declined: "bg-destructive/15 text-destructive",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${map[status] || "bg-muted"}`}>{status}</span>;
}

function EmptyState({ msg, cta }: { msg: string; cta?: { label: string; href: string } }) {
  return (
    <div className="grid place-items-center py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed">
      <p className="text-sm text-slate-500">{msg}</p>
      {cta && <Link to={cta.href} className="mt-3 text-xs font-bold text-accent hover:underline">{cta.label} →</Link>}
    </div>
  );
}
