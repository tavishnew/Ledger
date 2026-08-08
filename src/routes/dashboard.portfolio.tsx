import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Plus, Sparkles, RefreshCw, X, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber, Reveal, SpotlightCard } from "@/components/motion-primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { api } from "@/lib/api-client";
import { money, compact } from "@/lib/utils";

const SECTORS = [
  "Technology",
  "Healthcare",
  "Financials",
  "Consumer Discretionary",
  "Consumer Staples",
  "Energy",
  "Utilities",
  "Industrials",
  "Materials",
  "Real Estate",
  "Communication Services",
  "Other",
] as const;

export const Route = createFileRoute("/dashboard/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — Pennywise" },
      {
        name: "description",
        content:
          "Track your stocks and funds: portfolio value, day movers, allocation by sector and every holding's gain or loss.",
      },
      { property: "og:title", content: "Portfolio — Pennywise" },
      {
        property: "og:description",
        content: "Stocks, funds, allocation and performance in one playful view.",
      },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    ticker: "",
    name: "",
    shares: 0,
    cost_basis: 0,
    sector: "Technology",
    last_price_cents: 0,
  });

  const fetchStockData = async (ticker: string) => {
    const apiKey = import.meta.env['VITE_FINHUB_API_KEY'];
    if (!apiKey || !ticker) return;

    try {
      const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${apiKey}`);
      const data = await response.json();
      
      if (data.c) {
        setFormData(prev => ({
          ...prev,
          last_price_cents: Math.round(data.c * 100)
        }));
      }
    } catch (error) {
      console.error('Failed to fetch stock data:', error);
    }
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api.dashboard.summary(),
  });

  const createMutation = useMutation({
    mutationFn: api.holdings.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setShowModal(false);
      setFormData({ ticker: "", name: "", shares: 0, cost_basis: 0, sector: "Technology", last_price_cents: 0 });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowModal(false);
    setFormData({ ticker: "", name: "", shares: 0, cost_basis: 0, sector: "Technology", last_price_cents: 0 });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Investments</p>
            <h1 className="display mt-2 text-4xl">Loading...</h1>
          </div>
        </Reveal>
        {Array.from({ length: 3 }).map((_, i) => (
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
            <p className="text-destructive">Failed to load portfolio</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const portfolio = data?.data?.portfolio;
  if (!portfolio) return null;

  const rows = portfolio.holdings;
  const sectors = portfolio.sectors;

  const sorted = [...rows].sort((a, b) => b.pct - a.pct);
  const hasHoldings = sorted.length > 0;
  const best = hasHoldings ? sorted[0] : null;
  const worst = hasHoldings ? sorted[sorted.length - 1] : null;

  return (
    <>
      <div className="mx-auto max-w-7xl">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Investments</p>
          <h1 className="display mt-2 text-4xl">Portfolio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {rows.length} holdings across stocks, funds and bonds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="rounded-full bg-sun/25 px-3 py-1 text-sun-foreground hover:bg-sun/25">
            <Sparkles className="mr-1 h-3.5 w-3.5" /> Rebalance due
          </Badge>
          <Button size="sm" className="rounded-full shadow-pop" onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4" /> Add holding
          </Button>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[
          { l: "Portfolio value", v: portfolio.totalValue, tone: "text-foreground", note: "Across 3 brokerages" },
          { l: "Invested", v: portfolio.totalInvested, tone: "text-grape", note: "Total cost basis" },
          {
            l: "Unrealised gain",
            v: portfolio.unrealizedGain,
            tone: portfolio.unrealizedGain >= 0 ? "text-teal" : "text-primary",
            note: `${portfolio.unrealizedGain >= 0 ? "+" : "−"}${Math.abs(portfolio.gainPercent).toFixed(1)}% all time`,
          },
        ].map((s, i) => (
          <Reveal key={s.l} delay={i * 0.06}>
            <SpotlightCard>
              <p className="kicker">{s.l}</p>
              <p className={`display mt-2 text-3xl ${s.tone}`}>
                <AnimatedNumber value={Math.abs(s.v)} prefix="$" decimals={2} />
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
              <h2 className="text-lg font-bold">Portfolio value</h2>
              <span className="text-xs text-muted-foreground">Last 6 months</span>
            </div>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sectors} margin={{ left: 12, right: 12, top: 4, bottom: 0 }}>
                  {/* Placeholder trend data - would come from a dedicated endpoint */}
                  <defs>
                    <linearGradient id="gVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--grape)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--grape)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="sector"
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
                  />
                  <Area type="monotone" dataKey="value" stroke="var(--grape)" strokeWidth={2.5} fill="url(#gVal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Allocation</h2>
            <div className="mt-6 space-y-5">
              {sectors.map((s, i) => (
                <div key={s.sector}>
                  <div className="mb-2 flex items-baseline justify-between text-sm">
                    <span className="font-medium">{s.sector}</span>
                    <span className="figure text-xs text-muted-foreground">
                      {compact(s.value)} · {s.pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${s.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: i * 0.1, ease: "easeOut" }}
                      className={`h-full rounded-full ${["bg-primary", "bg-teal", "bg-sun", "bg-grape", "bg-positive"][i % 5]}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {hasHoldings && [
                { l: "Top mover", h: best, tone: "text-teal", bg: "bg-teal/10" },
                { l: "Needs love", h: worst, tone: "text-primary", bg: "bg-primary/10" },
              ].map((x) => (
                <div key={x.l} className={`rounded-2xl p-3 ${x.bg}`}>
                  <p className="kicker">{x.l}</p>
                  <p className="mt-1 text-sm font-bold">{x.h.ticker}</p>
                  <p className={`figure text-xs font-semibold ${x.tone}`}>
                    {x.h.pct >= 0 ? "+" : "−"}
                    {Math.abs(x.h.pct).toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-6">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className="flex items-baseline justify-between p-6">
            <h2 className="text-lg font-bold">Holdings</h2>
            <span className="text-xs text-muted-foreground">Prices delayed 15 min</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-y border-border bg-surface-2/60 text-left">
                  {["Ticker", "Shares", "Price", "Value", "Gain / loss"].map((h) => (
                    <th key={h} className="kicker px-6 py-3 font-semibold last:text-right">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-surface-2/50">
                    <td className="px-6 py-4">
                      <span className="block font-bold">{r.ticker}</span>
                      <span className="block text-xs text-muted-foreground">{r.name}</span>
                    </td>
                    <td className="figure px-6 py-4">{Number(r.shares).toLocaleString()}</td>
                    <td className="figure px-6 py-4">{money(r.lastPriceCents ? r.lastPriceCents / 100 : Number(r.costBasis))}</td>
                    <td className="figure px-6 py-4 font-semibold">{money(r.value)}</td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`figure inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.gain >= 0 ? "bg-teal/15 text-teal" : "bg-primary/10 text-primary"
                        }`}
                      >
                        {r.gain >= 0 ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        {money(r.gain)} · {Math.abs(r.pct).toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>
    </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add new holding</DialogTitle>
            <DialogDescription>Track a stock, fund, or bond in your portfolio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ticker">Ticker</Label>
              <div className="flex gap-2">
                <Input
                  id="ticker"
                  placeholder="AAPL"
                  value={formData.ticker}
                  onChange={(e) => setFormData({ ...formData, ticker: e.target.value.toUpperCase() })}
                  required
                  maxLength={10}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => fetchStockData(formData.ticker)}
                  disabled={!formData.ticker}
                  title="Fetch current price"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Apple Inc."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sector">Sector</Label>
              <Select value={formData.sector} onValueChange={(v) => setFormData({ ...formData, sector: v })} >
                <SelectTrigger id="sector">
                  <SelectValue placeholder="Select sector" />
                </SelectTrigger>
                <SelectContent>
                  {SECTORS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shares">Shares</Label>
                <Input
                  id="shares"
                  type="number"
                  step="0.0001"
                  min="0"
                  placeholder="10"
                  value={formData.shares}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({ ...formData, shares: value === '' ? '' : Number(value) })
                  }}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="costBasis">Cost basis per share ($)</Label>
                <Input
                  id="costBasis"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="150.00"
                  value={formData.cost_basis}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({ ...formData, cost_basis: value === '' ? '' : Number(value) })
                  }}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastPrice">Current price ($) — optional</Label>
              <Input
                id="lastPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="175.00"
                value={formData.last_price_cents / 100}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, last_price_cents: value === '' ? 0 : Math.round(Number(value) * 100) })
                }}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Adding..." : "Add holding"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}