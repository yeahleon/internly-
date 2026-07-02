import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AuthGate } from "@/components/auth-gate";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useState } from "react";
import { Users, Briefcase, Building, Search, Edit2, Trash2, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: () => (
    <AuthGate requireRole="admin">
      <AdminDashboard />
    </AuthGate>
  ),
});

export function AdminDashboard() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editingRecruiter, setEditingRecruiter] = useState<any | null>(null);
  const [newCompany, setNewCompany] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch recruiter profiles and their associated internships
  const { data: recruiters = [], isLoading } = useQuery({
    queryKey: ["admin-recruiters"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*, internships(id, title, is_active)")
        .eq("role", "recruiter")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const handleEditCompany = (recruiter: any) => {
    setEditingRecruiter(recruiter);
    setNewCompany(recruiter.company_name || "");
  };

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecruiter) return;
    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update({ company_name: newCompany })
      .eq("id", editingRecruiter.id);

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Company name updated!");
      setEditingRecruiter(null);
      qc.invalidateQueries({ queryKey: ["admin-recruiters"] });
    }
  };

  const deleteRecruiter = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete recruiter "${name}"? This will also delete all their postings and offers.`)) return;

    const { error } = await supabase.from("profiles").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Recruiter deleted");
      qc.invalidateQueries({ queryKey: ["admin-recruiters"] });
    }
  };

  const filteredRecruiters = recruiters.filter((r: any) => {
    const s = search.toLowerCase();
    return (
      (r.full_name || "").toLowerCase().includes(s) ||
      (r.email || "").toLowerCase().includes(s) ||
      (r.company_name || "").toLowerCase().includes(s)
    );
  });

  const totalPostings = recruiters.reduce((sum: number, r: any) => sum + (r.internships?.length || 0), 0);
  const activePostings = recruiters.reduce(
    (sum: number, r: any) => sum + (r.internships?.filter((i: any) => i.is_active).length || 0),
    0
  );
  // Unique company names count
  const uniqueCompanies = new Set(recruiters.map((r: any) => r.company_name).filter(Boolean)).size;

  return (
    <div className="min-h-screen">
      <DashboardHeader />
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-destructive font-semibold uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4" /> Admin Console
          </div>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">Admin Portal</h1>
          <p className="mt-2 text-muted-foreground">Manage platform recruiters, company profiles, and job postings.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <div className="surface-card p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Recruiters</div>
              <Users className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold">{recruiters.length}</div>
          </div>
          <div className="surface-card p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Companies</div>
              <Building className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold">{uniqueCompanies}</div>
          </div>
          <div className="surface-card p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Job Postings</div>
              <Briefcase className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold">{totalPostings}</div>
          </div>
          <div className="surface-card p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active Postings</div>
              <Briefcase className="h-4 w-4 text-success" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold">{activePostings}</div>
          </div>
        </div>

        {/* Filter and Table */}
        <div className="surface-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-xl font-semibold">Registered Recruiters & Companies</h2>
            <div className="relative w-full max-w-sm">
              <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
              </svg>
              <Input
                placeholder="Search by name, email, or company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-muted-foreground">Loading recruiters list...</div>
          ) : filteredRecruiters.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No recruiters found matching search parameters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-4">Recruiter / Contact</th>
                    <th className="py-3 px-4">Associated Company</th>
                    <th className="py-3 px-4">Job Postings</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {filteredRecruiters.map((r: any) => (
                    <tr key={r.id} className="hover:bg-surface-muted/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-foreground">{r.full_name || "N/A"}</div>
                        <div className="text-xs text-muted-foreground">{r.email}</div>
                        {r.phone && <div className="text-xs text-muted-foreground">{r.phone}</div>}
                      </td>
                      <td className="py-4 px-4 font-medium text-foreground">
                        {r.company_name ? (
                          <span className="inline-flex items-center gap-1">
                            {r.company_name}
                            <button
                              onClick={() => handleEditCompany(r)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              title="Edit company name"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                          </span>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => handleEditCompany(r)} className="h-8 text-xs text-accent">
                            + Add Company
                          </Button>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-foreground">{r.internships?.length || 0} postings</div>
                        <div className="text-xs text-muted-foreground">
                          {r.internships?.filter((i: any) => i.is_active).length || 0} active
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditCompany(r)}
                            className="h-8"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteRecruiter(r.id, r.full_name || r.email)}
                            className="h-8"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Company Dialog */}
      <Dialog open={!!editingRecruiter} onOpenChange={(o) => !o && setEditingRecruiter(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Company Association</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveCompany} className="space-y-4 py-2">
            <div>
              <Label className="mb-1.5 block">Recruiter</Label>
              <div className="text-sm font-semibold">{editingRecruiter?.full_name || editingRecruiter?.email}</div>
            </div>
            <div>
              <Label className="mb-1.5 block">Company Name</Label>
              <Input
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="Google, Meta, etc."
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingRecruiter(null)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Update Company"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
