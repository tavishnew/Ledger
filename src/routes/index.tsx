import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  Wallet,
  Target,
  Sparkles,
  LineChart,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuroraBackground } from "@/components/aurora-background";
import { SpotlightCard, AnimatedNumber, Reveal } from "@/components/motion-primitives";
import { SiteNav, SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pennywise — Fun, friendly money tracking" },
      {
        name: "description",
        content:
          "Pennywise turns budgeting into something you actually enjoy: playful dashboards, envelope budgets and instant clarity on where your money went.",
      },
      { property: "og:title", content: "Pennywise — Fun, friendly money tracking" },
      {
        property: "og:description",
        content:
          "Playful dashboards, envelope budgets and instant clarity on where your money went.",
      },
    ],
  }),
  component: Landing,
});

const LEDGER = [
  { label: "Salary — March", meta: "Income · 01 Mar", amount: "+4,820.00", up: true },
  { label: "Rent", meta: "Bills · 02 Mar", amount: "−1,450.00", up: false },
  { label: "Ramen night", meta: "Food · 04 Mar", amount: "−36.40", up: false },
  { label: "Savings jar", meta: "Savings · 05 Mar", amount: "−600.00", up: false },
];

const FEATURES = [
  {
    icon: Wallet,
    tint: "bg-primary/10 text-primary",
    title: "Every account, one place",
    body: "Cards, cash, savings jars and that one account you forgot about — all summed up live.",
  },
  {
    icon: Target,
    tint: "bg-teal/15 text-teal",
    title: "Budgets like envelopes",
    body: "Fill a category, watch it draw down. No streaks, no guilt trips — just the balance left.",
  },
  {
    icon: LineChart,
    tint: "bg-sun/25 text-sun-foreground",
    title: "Reports you'll read",
    body: "Trends and category breakdowns in clean, tabular figures you can scan in five seconds.",
  },
  {
    icon: Bell,
    tint: "bg-grape/15 text-grape",
    title: "Nudges, not nagging",
    body: "A friendly ping when a budget is running hot. Nothing else, ever.",
  },
  {
    icon: Sparkles,
    tint: "bg-primary/10 text-primary",
    title: "Auto-categorised",
    body: "Transactions sort themselves out, and learn from every correction you make.",
  },
  {
    icon: ShieldCheck,
    tint: "bg-teal/15 text-teal",
    title: "Private by default",
    body: "Your numbers are yours. Encrypted, never sold, exportable whenever you like.",
  },
];

const STEPS = [
  { n: "01", t: "Connect or add", b: "Add accounts in seconds, or import a statement." },
  { n: "02", t: "Fill your envelopes", b: "Give every category a number for the month." },
  { n: "03", t: "Live your life", b: "Pennywise keeps the arithmetic honest for you." },
];

function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />

      <main className="flex-1">
        <AuroraBackground>
          <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 sm:pt-24">
            <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <Reveal>
                  <Badge className="rounded-full bg-sun px-3 py-1 text-sun-foreground hover:bg-sun">
                    ✨ Budgeting, but make it fun
                  </Badge>
                </Reveal>
                <Reveal delay={0.06}>
                  <h1 className="display mt-6 text-balance text-5xl leading-[1.03] sm:text-6xl lg:text-7xl">
                    Know exactly where your money{" "}
                    <span className="text-gradient-warm">went</span>.
                  </h1>
                </Reveal>
                <Reveal delay={0.12}>
                  <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
                    Pennywise is the cheerful little ledger for accounts, transactions and
                    budgets. It does the maths, you keep the good decisions.
                  </p>
                </Reveal>
                <Reveal delay={0.18}>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <Button asChild size="lg" className="rounded-full shadow-pop">
                      <Link to="/signup">
                        Start free
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="rounded-full">
                      <Link to="/dashboard">Peek at the dashboard</Link>
                    </Button>
                  </div>
                </Reveal>
                <Reveal delay={0.24}>
                  <dl className="mt-12 grid max-w-md grid-cols-3 gap-6">
                    {[
                      { v: 38000, s: "+", l: "happy savers" },
                      { v: 4.9, l: "app store", d: 1 },
                      { v: 312, s: "$", l: "avg. monthly saved" },
                    ].map((s) => (
                      <div key={s.l}>
                        <dt className="display text-2xl">
                          <AnimatedNumber
                            value={s.v}
                            decimals={s.d ?? 0}
                            prefix={s.s === "$" ? "$" : ""}
                            suffix={s.s === "+" ? "+" : ""}
                          />
                        </dt>
                        <dd className="mt-1 text-xs text-muted-foreground">{s.l}</dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 40, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                className="relative"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-3xl border border-border bg-card p-0 shadow-lift"
                >
                  <div className="flex items-baseline justify-between border-b border-border px-6 py-5">
                    <div>
                      <p className="kicker">March balance</p>
                      <p className="display figure mt-1 text-3xl">$12,486.20</p>
                    </div>
                    <span className="rounded-full bg-teal/15 px-3 py-1 text-xs font-semibold text-teal">
                      +8.4% this month
                    </span>
                  </div>
                  <ul>
                    {LEDGER.map((row, i) => (
                      <motion.li
                        key={row.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                        className="flex items-center justify-between gap-4 border-b border-border px-6 py-4 last:border-b-0"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {row.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {row.meta}
                          </span>
                        </span>
                        <span
                          className={`figure shrink-0 text-sm font-semibold ${
                            row.up ? "text-teal" : "text-foreground"
                          }`}
                        >
                          {row.amount}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 12, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -bottom-8 -left-6 hidden rounded-2xl border border-border bg-sun px-5 py-4 text-sun-foreground shadow-lift sm:block"
                >
                  <p className="text-xs font-bold uppercase tracking-widest">Groceries</p>
                  <p className="figure display text-xl">$118 left</p>
                </motion.div>
              </motion.div>
            </div>
          </section>
        </AuroraBackground>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="max-w-2xl">
            <p className="kicker">Everything you need</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">
              Small app. Serious about your money.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <SpotlightCard className="h-full">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-2xl ${f.tint}`}
                  >
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {f.body}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="border-y border-border bg-surface-2/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <p className="display text-5xl text-primary/25">{s.n}</p>
                <h3 className="mt-3 text-xl font-bold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.b}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-10 text-center shadow-lift sm:p-16">
              <div className="blob -left-10 top-0 h-64 w-64 bg-primary/40" />
              <div className="blob -right-10 bottom-0 h-64 w-64 bg-teal/40" />
              <div className="relative">
                <h2 className="display text-4xl sm:text-5xl">
                  Your money, finally making sense.
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
                  Free while you find your feet. No card, no lock-in, export anytime.
                </p>
                <Button asChild size="lg" className="mt-8 rounded-full shadow-pop">
                  <Link to="/signup">
                    Create your account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
