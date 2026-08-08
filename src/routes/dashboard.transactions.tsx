import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Filter, RefreshCw, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Reveal, SpotlightCard, AnimatedNumber } from "@/components/motion-primitives";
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
import { money } from "@/lib/utils";

const CATS = ["All", "Income", "Bills", "Food", "Shopping", "Savings"];
const TRANSACTION_CATEGORIES = ["Income", "Bills", "Food", "Shopping", "Savings", "Transport", "Entertainment", "Health", "Other"] as const;

export const Route = createFileRoute("/dashboard/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — Pennywise" },
      {
        name: "description",
        content: "Every payment, refund and paycheck in one filterable, friendly list.",
      },
      { property: "og:title", content: "Transactions — Pennywise" },
      { property: "og:description", content: "Filter and review all of your money movements." },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const [cat, setCat] = useState("All");
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["transactions", cat],
    queryFn: () => api.transactions.list({ category: cat === "All" ? undefined : cat }),
  });

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    account_id: "",
    label: "",
    category: "Food",
    amount: 0,
    occurred_at: new Date().toISOString().slice(0, 10),
  });

  const createMutation = useMutation({
    mutationFn: api.transactions.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setShowModal(false);
      setFormData({ account_id: "", label: "", category: "Food", amount: 0, occurred_at: new Date().toISOString().slice(0, 10) });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowModal(false);
    setFormData({ account_id: "", label: "", category: "Food", amount: 0, occurred_at: new Date().toISOString().slice(0, 10) });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <Reveal>
          <p className="kicker">Transactions</p>
          <h1 className="display mt-2 text-4xl">Loading...</h1>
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
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
            <p className="text-destructive">Failed to load transactions</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const transactions = data?.data ?? [];
  const inflow = transactions.filter((t) => Number(t.amount) > 0).reduce((s, t) => s + Number(t.amount), 0);
  const outflow = transactions.filter((t) => Number(t.amount) < 0).reduce((s, t) => s - Number(t.amount), 0);

  return (
    <>
      <div className="mx-auto max-w-6xl">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">March 2026</p>
            <h1 className="display mt-2 text-4xl">Transactions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {transactions.length} movements this month across all accounts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh
            </Button>
            <Button size="sm" className="rounded-full shadow-pop" onClick={() => setShowModal(true)}>
              <Plus className="h-4 w-4" /> Add transaction
            </Button>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[
            { l: "Money in", v: inflow, tone: "text-teal" },
            { l: "Money out", v: outflow, tone: "text-primary" },
            { l: "Net", v: inflow - outflow, tone: "text-foreground" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i * 0.06}>
              <SpotlightCard>
                <p className="kicker">{s.l}</p>
                <p className={`display mt-2 text-2xl ${s.tone}`}>
                  <AnimatedNumber value={Math.abs(s.v)} prefix="$" decimals={2} />
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <Filter className="h-4 w-4 text-muted-foreground" />
              {CATS.map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={c === cat ? "default" : "outline"}
                  onClick={() => setCat(c)}
                  className="rounded-full"
                >
                  {c}
                </Button>
              ))}
            </div>

            <ul className="divide-y divide-border">
              {transactions.map((t) => {
                const isUp = Number(t.amount) > 0;
                return (
                  <li key={t.id} className="flex items-center gap-3 py-4">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-full ${
                        isUp ? "bg-teal/15 text-teal" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {isUp ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{t.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {t.category} · {new Date(t.occurredAt).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      </span>
                    </span>
                    <span className={`figure text-sm font-semibold ${isUp ? "text-teal" : "text-foreground"}`}>
                      {money(Number(t.amount))}
                    </span>
                  </li>
                );
              })}
              {transactions.length === 0 && (
                <li className="py-10 text-center text-sm text-muted-foreground">
                  Nothing here yet for {cat}.
                </li>
              )}
            </ul>
          </div>
        </Reveal>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add transaction</DialogTitle>
            <DialogDescription>Record a new income or expense.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="label">Description</Label>
              <Input
                id="label"
                placeholder="e.g. Grocery shopping"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })} >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {TRANSACTION_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="25.00"
                  value={formData.amount / 100}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData({ ...formData, amount: value === '' ? 0 : Math.round(Number(value) * 100) })
                  }}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select value={formData.amount >= 0 ? "Income" : "Expense"} onValueChange={(v) => {
                  const currentAbs = Math.abs(formData.amount);
                  setFormData({ ...formData, amount: v === "Income" ? currentAbs : -currentAbs });
                }} >
                  <SelectTrigger>
                    <SelectValue placeholder="Income/Expense" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Income">Income (+)</SelectItem>
                    <SelectItem value="Expense">Expense (−)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.occurred_at}
                onChange={(e) => setFormData({ ...formData, occurred_at: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account">Account (optional)</Label>
              <Input
                id="account"
                placeholder="Select account..."
                value={formData.account_id}
                onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                disabled
              />
              <p className="text-xs text-muted-foreground">Account linking coming soon</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Adding..." : "Add transaction"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}