import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Briefcase, LogOut, User as UserIcon, Shield, Settings, FileText, Award, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function DashboardHeader() {
  const { user, profile, isStudent, isRecruiter } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const qc = useQueryClient();
  const [profileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    university: "",
    phone: "",
    bio: "",
    skills: "",
    company_name: "",
  });

  // Populate form when profile changes or dialog opens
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
  }, [profile, profileOpen]);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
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
      .eq("id", user.id);

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Profile updated successfully!");
      setProfileOpen(false);
      qc.invalidateQueries();
      router.invalidate();
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-1 select-none">
            <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
            </svg>
            <span className="font-display font-extrabold text-xl tracking-tighter text-slate-900">
              intern<span className="text-blue-600">ly.</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {isStudent && (
              <>
                <Link to="/internships" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Browse Jobs
                </Link>
                <Link to="/my/resume" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  My Resume
                </Link>
                <Link to="/my/applications" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Applications
                </Link>
                <Link to="/my/offers" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Offers
                </Link>
                <Link to="/my/certificates" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Certificates
                </Link>
              </>
            )}

            {isRecruiter && (
              <>
                <Link to="/recruiter/postings" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Our Postings
                </Link>
                <Link to="/recruiter/applications" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Candidate Applications
                </Link>
                <Link to="/recruiter/certificates" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                  Issue Credentials
                </Link>
              </>
            )}

            {profile?.role === "admin" && (
              <Link to="/admin" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>
                Admin Panel
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30 transition-colors">
                  {profile?.full_name ? (
                    <span className="font-display text-sm font-bold uppercase">{profile.full_name[0]}</span>
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-xs text-muted-foreground">Logged in as</div>
                  <div className="truncate text-sm font-semibold">{profile?.full_name || profile?.email}</div>
                  <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent">
                    <Shield className="h-3 w-3" /> {profile?.role}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setProfileOpen(true)}>
                  <Settings className="mr-2 h-4 w-4" /> Edit Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}>
                  Dashboard Home
                </DropdownMenuItem>
                {isStudent && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/my/resume" })}>
                    My Resume
                  </DropdownMenuItem>
                )}
                {profile?.role === "admin" && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin" })}>
                    Admin Panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="text-destructive font-medium">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile Details</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProfile} className="space-y-4 py-2">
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
                  placeholder="Stanford University"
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
                placeholder="+1 (555) 019-2834"
              />
            </div>

            {isStudent && (
              <div>
                <Label className="mb-1.5 block">Skills (comma separated)</Label>
                <Input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="React, TypeScript, Node.js, Python"
                />
              </div>
            )}

            <div>
              <Label className="mb-1.5 block">Short Bio</Label>
              <Textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setProfileOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  );
}
