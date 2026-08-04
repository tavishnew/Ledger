import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, TrendingUp, RefreshCw } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { AnimatedNumber, Reveal, SpotlightCard } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { money, compact } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Pennywise" },
      {
        name: "description",
        content:
          "Your Pennywise dashboard: net worth, cashflow, envelope budgets and the latest transactions at a glance.",
      },
      { property: "og:title", content: "Dashboard — Pennywise" },
      {
        property: "og:description",
        content: "Net worth, cashflow, envelope budgets and recent transactions at a glance.",
      },
    ],
  }),
  component: DashboardOverview,
});

function DashboardOverview() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api.dashboard.summary(),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Dashboard</p>
            <h1 className="display mt-2 text-4xl">Loading...</h1>
          </div>
        </Reveal>
        {[...Array(3)].map((_, i) => (
          <Reveal key={i} delay={i * 0.06}>
            <SpotlightCard>
              <div className="h-4 bg-muted animate-pulse rounded w-1/4" />
              <div className="mt-4 h-8 bg-muted animate-pulse rounded w-1/2" />
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
            <p className="text-destructive">Failed to load dashboard</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const summary = data?.data;
  if (!summary) return null;

  const portfolio = summary.portfolio ?? { totalValue: 0 };

  return (
    <div className="mx-auto max-w-7xl">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">{new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="display mt-2 text-4xl">Morning 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            You&apos;re spending {summary.thisMonthOut > 0 ? Math.round((1 - summary.thisMonthIn / summary.thisMonthOut) * 100) : 0}% less than last month. Keep it up.
          </p>
        </div>
        <Badge className="rounded-full bg-teal/15 px-3 py-1 text-teal hover:bg-teal/15">
          <TrendingUp className="mr-1 h-3.5 w-3.5" /> On track
        </Badge>
      </Reveal>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[
          { l: "Net worth", v: summary.totalBalance, tone: "text-foreground", note: `Portfolio: $${compact(summary.portfolio.totalValue)}` },
          { l: "Money in", v: summary.thisMonthIn, tone: "text-teal", note: "March to date" },
          { l: "Money out", v: summary.thisMonthOut, tone: "text-primary", note: "March to date" },
        ].map((s, i) => (
          <Reveal key={s.l} delay={i * 0.06}>
            <SpotlightCard>
              <p className="kicker">{s.l}</p>
              <p className={`display mt-2 text-3xl ${s.tone}`}>
                <AnimatedNumber value={s.v} prefix="$" decimals={2} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-bold">Cashflow</h2>
              <span className="text-xs text-muted-foreground">Last 6 months</span>
            </div>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summary.cashflow} margin={{ left: 12, right: 12, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--teal)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--teal)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--border)" }}
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      color: "var(--card-foreground)",
                      fontSize: 12,
                    }}
                    formatter={(value: number, name: string) => [money(value), name === "in" ? "Money in" : "Money out"]}
                  />
                  <Area type="monotone" dataKey="in" stroke="var(--teal)" strokeWidth={2.5} fill="url(#gIn)" />
                  <Area type="monotone" dataKey="out" stroke="var(--primary)" strokeWidth={2.5} fill="url(#gOut)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Envelopes</h2>
            <div className="mt-6 space-y-5">
              {summary.budgets.map((b, i) => (
                <div key={b.id || b.label}>
                  <div className="mb-2 flex items-baseline justify-between text-sm">
                    <span className="font-medium">{b.label}</span>
                    <span className="figure text-xs text-muted-foreground">
                      {money(b.spent)} / {money(b.total)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${b.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: i * 0.1, ease: "easeOut" }}
                      className={`h-full rounded-full ${b.colorToken}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Accounts</h2>
            <div className="mt-4 space-y-3">
              {summary.budgets.slice(0, 3).map((b) => ( // placeholder - would come from accounts API
                <div
                  key={b.label}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/50 px-4 py-3 transition-colors hover:bg-surface-2"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{b.label}</span>
                    <span className="block text-xs text-muted-foreground">Budget</span>
                  </span>
                  <span className="figure text-sm font-semibold">{money(b.total)}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-bold">Recent transactions</h2>
              <span className="text-xs font-medium text-primary">View all</span>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {summary.budgets.slice(0, 5).map((b, i) => ( // placeholder
                <li
                  key={b.label}
                  className="flex items-center gap-3 py-3.5"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{b.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      Budget · {new Date().toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <span className="figure text-sm font-semibold text-teal">
                    +{money(b.total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  );
}