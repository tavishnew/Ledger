import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Plus, Target, RefreshCw, X, Calendar } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion-primitives";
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

const GOAL_COLORS = [
  { token: "bg-grape", label: "Grape" },
  { token: "bg-teal", label: "Teal" },
  { token: "bg-sun", label: "Sun" },
  { token: "bg-primary", label: "Coral" },
  { token: "bg-positive", label: "Green" },
] as const;

export const Route = createFileRoute("/dashboard/goals")({
  head: () => ({
    meta: [
      { title: "Goals — Pennywise" },
      {
        name: "description",
        content: "Savings goals with progress bars, target dates and how much is left to save.",
      },
      { property: "og:title", content: "Goals — Pennywise" },
      { property: "og:description", content: "Track savings goals and target dates." },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    label: "",
    target_cents: 0,
    color_token: "bg-grape",
    target_date: "",
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api.dashboard.summary(),
  });

  const createMutation = useMutation({
    mutationFn: api.goals.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setShowModal(false);
      setFormData({ label: "", target_cents: 0, color_token: "bg-grape", target_date: "" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowModal(false);
    setFormData({ label: "", target_cents: 0, color_token: "bg-grape", target_date: "" });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Saving for</p>
            <h1 className="display mt-2 text-4xl">Loading...</h1>
          </div>
        </Reveal>
        {Array.from({ length: 3 }).map((_, i) => (
          <Reveal key={i} delay={i * 0.06}>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft animate-pulse">
              <div className="h-6 bg-muted rounded w-1/3" />
              <div className="mt-4 h-4 bg-muted rounded w-1/2" />
            </div>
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
            <p className="text-destructive">Failed to load goals</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const goals = data?.data?.goals ?? [];

  return (
    <>
      <div className="mx-auto max-w-5xl">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Saving for</p>
          <h1 className="display mt-2 text-4xl">Goals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Small, steady contributions beat big heroic ones.
          </p>
        </div>
        <Button size="sm" className="rounded-full shadow-pop" onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> New goal
        </Button>
      </Reveal>

      <div className="mt-8 space-y-5">
        {goals.map((g, i) => {
          const pct = Math.min(100, g.pct);
          return (
            <Reveal key={g.id || g.label} delay={i * 0.06}>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-grape/10 text-grape">
                      <Target className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold">{g.label}</h2>
                      <p className="text-xs text-muted-foreground">On track for {g.targetDate ? new Date(g.targetDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}</p>
                    </div>
                  </div>
                  <p className="figure text-sm font-semibold">
                    {compact(g.saved)}<span className="text-muted-foreground"> / {compact(g.target)}</span>
                  </p>
                </div>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.08, ease: "easeOut" }}
                    className={`h-full rounded-full ${g.colorToken}`}
                  />
                </div>
                <p className="figure mt-2 text-xs text-muted-foreground">
                  {pct}% there · {compact(g.target - g.saved)} to go
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create new goal</DialogTitle>
            <DialogDescription>Set a savings target and watch your progress grow.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="label">Goal name</Label>
              <Input
                id="label"
                placeholder="e.g. Emergency fund"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="target">Target amount</Label>
              <Input
                id="target"
                type="number"
                step="0.01"
                placeholder="5000.00"
                value={formData.target_cents / 100}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, target_cents: value === '' ? 0 : Math.round(Number(value) * 100) })
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex flex-wrap gap-2">
                {GOAL_COLORS.map((c) => (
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
              <Label htmlFor="targetDate">Target date (optional)</Label>
              <Input
                id="targetDate"
                type="date"
                value={formData.target_date}
                onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating..." : "Create goal"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}