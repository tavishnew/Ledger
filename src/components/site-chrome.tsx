import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PiggyBank } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-pop">
        <PiggyBank className="h-5 w-5" />
      </span>
      <span className="display text-xl">Pennywise</span>
    </Link>
  );
}

export function SiteNav() {
  const links = [{ to: "/dashboard", label: "Dashboard" }];


  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl"
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Logo />
        <div className="hidden items-center gap-7 text-sm font-medium md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/signin">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full shadow-pop">
            <Link to="/signup">Get started</Link>
          </Button>
        </div>
      </nav>
    </motion.header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-2/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
        <Logo />
        <p className="text-sm text-muted-foreground">
          Made for people who like knowing where the money went.
        </p>
      </div>
    </footer>
  );
}
