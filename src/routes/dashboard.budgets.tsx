import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Plus, RefreshCw, X, Palette } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Reveal, SpotlightCard, AnimatedNumber } from "@/components/motion-primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const BUDGET_COLORS = [
  { token: "bg-primary", label: "Coral" },
  { token: "bg-teal", label: "Teal" },
  { token: "bg-sun", label: "Sun" },
  { token: "bg-grape", label: "Grape" },
  { token: "bg-positive", label: "Green" },
] as const;

export const Route = createFileRoute("/dashboard/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — Pennywise" },
      {
        name: "description",
        content: "Envelope budgets that show exactly how much is left to spend in each category.",
      },
      { property: "og:title", content: "Budgets — Pennywise" },
      { property: "og:description", content: "Envelope budgets with live spend and remaining amounts." },
    ],
  }),
  component: BudgetsPage,
});

function BudgetsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    label: "",
    total_cents: 0,
    color_token: "bg-primary",
    period_month: new Date().toISOString().slice(0, 7),
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api.dashboard.summary(),
  });

  const createMutation = useMutation({
    mutationFn: api.budgets.upsert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setShowModal(false);
      setFormData({ label: "", total_cents: 0, color_token: "bg-primary", period_month: new Date().toISOString().slice(0, 7) });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowModal(false);
    setFormData({ label: "", total_cents: 0, color_token: "bg-primary", period_month: new Date().toISOString().slice(0, 7) });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Envelopes</p>
            <h1 className="display mt-2 text-4xl">Loading...</h1>
          </div>
        </Reveal>
        {Array.from({ length: 4 }).map((_, i) => (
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
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
            <p className="text-destructive">Failed to load budgets</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const budgets = data?.data?.budgets ?? [];
  const spent = budgets.reduce((s, b) => s + b.spent, 0);
  const total = budgets.reduce((s, b) => s + b.total, 0);

  return (
    <>
      <div className="mx-auto max-w-5xl">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Envelopes</p>
            <h1 className="display mt-2 text-4xl">Budgets</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {money(total - spent)} left to spend before the end of {new Date().toLocaleString("en-US", { month: "long" })}.
            </p>
          </div>
          <Button size="sm" className="rounded-full shadow-pop" onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4" /> New envelope
          </Button>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[
            { l: "Budgeted", v: total, tone: "text-foreground" },
            { l: "Spent", v: spent, tone: "text-primary" },
            { l: "Remaining", v: total - spent, tone: "text-teal" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i * 0.06}>
              <SpotlightCard>
                <p className="kicker">{s.l}</p>
                <p className={`display mt-2 text-2xl ${s.tone}`}>
                  <AnimatedNumber value={s.v} prefix="$" />
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {budgets.map((b, i) => (
            <Reveal key={b.id || b.label} delay={i * 0.05}>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-bold">{b.label}</h2>
                  <span className="figure text-xs text-muted-foreground">{b.pct}% used</span>
                </div>
                <p className="figure mt-3 text-2xl font-semibold">
                  {money(b.total - b.spent)}
                  <span className="text-sm font-normal text-muted-foreground"> left</span>
                </p>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${b.pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: i * 0.08, ease: "easeOut" }}
                    className={`h-full rounded-full ${b.colorToken}`}
                  />
                </div>
                <p className="figure mt-2 text-xs text-muted-foreground">
                  {money(b.spent)} spent of {money(b.total)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create new envelope</DialogTitle>
            <DialogDescription>Set a budget amount and color for this category.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="label">Envelope name</Label>
              <Input
                id="label"
                placeholder="e.g. Groceries"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="total">Budget amount</Label>
              <Input
                id="total"
                type="number"
                step="0.01"
                placeholder="500.00"
                value={formData.total_cents / 100}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, total_cents: value === '' ? 0 : Math.round(Number(value) * 100) })
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex flex-wrap gap-2">
                {BUDGET_COLORS.map((c) => (
                  <button
                    key={c.token}
                    type="button"
                    onClick={() => setFormData({ ...formData, color_token: c.token })}
                    className={`h-8 w-8 rounded-full border-2 transition-all ${
                      formData.color_token === c.token ? "border-foreground scale-110" : "border-border hover:border-primary/50"
                    } ${c.token}`}
                    aria-label={c.label}
                    aria-pressed={formData.color_token === c.token}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="period">Month</Label>
              <Input
                id="period"
                type="month"
                value={formData.period_month}
                onChange={(e) => setFormData({ ...formData, period_month: e.target.value })}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating..." : "Create envelope"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}