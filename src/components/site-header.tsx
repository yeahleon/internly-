import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import { LogOut, User as UserIcon, Shield, ChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export function SiteHeader() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  const isHome = location.pathname === "/";

  return (
    <header className={`sticky top-0 z-40 w-full ${isHome ? 'bg-brand-yellow border-transparent' : 'bg-background/80 backdrop-blur-xl border-b border-border/60'}`}>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 relative">
        <div className="flex items-center gap-6">
          <button className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 hover:bg-white/30 transition-colors border border-brand-dark/10 shadow-sm" onClick={() => window.history.back()}>
            <ChevronLeft className="h-5 w-5 text-brand-dark" />
          </button>
          
          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/" className="text-sm font-semibold text-brand-dark hover:text-black">
              Home
            </Link>
            <Link to="/" className="text-sm font-medium text-brand-dark/70 hover:text-brand-dark">
              Blog
            </Link>
            <Link to="/" className="text-sm font-medium text-brand-dark/70 hover:text-brand-dark">
              Course
            </Link>
          </nav>
        </div>

        <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex items-center select-none">
          <span className="font-serif text-[26px] italic font-semibold tracking-tight text-brand-dark">
            internly.
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 border-brand-dark/20 hover:bg-black/5">
                  <UserIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">{profile?.full_name || profile?.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-2xl border-border/50 bg-background/95 p-2 shadow-xl backdrop-blur-xl">
                <DropdownMenuLabel className="px-3 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Signed in as</div>
                  <div className="truncate text-sm font-medium">{profile?.email}</div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-dark">
                    <Shield className="h-3.5 w-3.5" /> {profile?.role}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground" onClick={() => navigate({ to: "/dashboard" })}>
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut} className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link to="/auth" className="text-sm font-semibold text-brand-dark hover:text-black hidden sm:block">
                Log In
              </Link>
              <Button asChild className="rounded-full bg-brand-dark text-white hover:bg-black px-6 h-10">
                <Link to="/auth" search={{ mode: "signup" } as never}>Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
