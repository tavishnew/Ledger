import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/site-chrome";
import { AuroraBackground } from "@/components/aurora-background";

export function AuthShell({
  kicker,
  title,
  subtitle,
  quote,
  quoteAuthor,
  children,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  quote: string;
  quoteAuthor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <p className="kicker">{kicker}</p>
            <h1 className="display mt-3 text-3xl sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>

      {/* Art side */}
      <AuroraBackground className="hidden bg-surface-2/70 lg:flex">
        <div className="flex h-full flex-col justify-center gap-8 px-14 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl border border-border bg-card p-7 shadow-lift"
          >
            <p className="kicker">This month</p>
            <p className="display figure mt-2 text-4xl">$2,140 left</p>
            <div className="mt-6 space-y-4">
              {[
                { l: "Groceries", p: 62, c: "bg-primary" },
                { l: "Transport", p: 38, c: "bg-teal" },
                { l: "Fun money", p: 81, c: "bg-sun" },
              ].map((b, i) => (
                <div key={b.l}>
                  <div className="mb-1.5 flex justify-between text-xs font-medium">
                    <span>{b.l}</span>
                    <span className="figure text-muted-foreground">{b.p}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${b.p}%` }}
                      transition={{ duration: 1, delay: 0.3 + i * 0.15, ease: "easeOut" }}
                      className={`h-full rounded-full ${b.c}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="max-w-md"
          >
            <Sparkles className="h-5 w-5 text-primary" />
            <p className="display mt-3 text-2xl leading-snug">“{quote}”</p>
            <footer className="mt-3 text-sm text-muted-foreground">{quoteAuthor}</footer>
          </motion.blockquote>
        </div>
      </AuroraBackground>
    </div>
  );
}
