import { Link, useLocation } from "@tanstack/react-router";

export function SiteFooter() {
  const location = useLocation();
  const isIndex = location.pathname === "/";

  return (
    <footer className="mt-20 border-t border-border/60 bg-surface-muted/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <div className="font-display text-lg font-bold">Internly</div>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">The professional internship platform for the next generation of talent.</p>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Platform</div>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/internships" className="hover:text-foreground text-muted-foreground">Browse internships</Link></li>
            {isIndex && (
              <li><Link to="/verify" className="hover:text-foreground text-muted-foreground">Verify certificate</Link></li>
            )}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">For you</div>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/auth" className="hover:text-foreground text-muted-foreground">Sign in</Link></li>
            <li><Link to="/auth" className="hover:text-foreground text-muted-foreground">Create account</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Trust</div>
          <p className="mt-3 text-sm text-muted-foreground">Every offer and certificate is cryptographically verifiable via a public code.</p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Internly. Crafted for excellence.
      </div>
    </footer>
  );
}
