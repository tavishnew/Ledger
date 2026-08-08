import { createFileRoute } from "@tanstack/react-router";
import { Plus, RefreshCw, CreditCard, PiggyBank, Wallet, X } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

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

const ICONS: Record<string, React.ReactNode> = {
  Checking: <Wallet className="h-5 w-5" />,
  Credit: <CreditCard className="h-5 w-5" />,
  Savings: <PiggyBank className="h-5 w-5" />,
};

const TINTS: Record<string, string> = {
  Checking: "bg-primary/10 text-primary",
  Credit: "bg-sun/25 text-sun-foreground",
  Savings: "bg-teal/15 text-teal",
};

const TYPES = ["Checking", "Credit", "Savings"] as const;

export const Route = createFileRoute("/dashboard/accounts")({
  head: () => ({
    meta: [
      { title: "Accounts — Pennywise" },
      {
        name: "description",
        content: "All your checking, credit and savings accounts with live balances in one place.",
      },
      { property: "og:title", content: "Accounts — Pennywise" },
      { property: "og:description", content: "Checking, credit and savings balances in one place." },
    ],
  }),
  component: AccountsPage,
});

function AccountsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", type: "Checking" as const, balance: 0, numberLast4: "" });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["accounts"],
    queryFn: () => api.accounts.list(),
  });

  const createMutation = useMutation({
    mutationFn: api.accounts.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setShowModal(false);
      setFormData({ name: "", type: "Checking", balance: 0, numberLast4: "" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleClose = () => {
    setShowModal(false);
    setFormData({ name: "", type: "Checking", balance: 0, numberLast4: "" });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Linked</p>
            <h1 className="display mt-2 text-4xl">Loading...</h1>
          </div>
        </Reveal>
        {Array.from({ length: 3 }).map((_, i) => (
          <Reveal key={i} delay={i * 0.06}>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft animate-pulse">
              <div className="h-11 w-11 bg-muted rounded-2xl" />
              <div className="mt-4 h-6 bg-muted rounded w-1/4" />
              <div className="mt-2 h-4 bg-muted rounded w-1/3" />
              <div className="mt-4 h-8 bg-muted rounded w-1/4" />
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
            <p className="text-destructive">Failed to load accounts</p>
            <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full shadow-pop">
              <RefreshCw className="h-4 w-4 mr-2" /> Try again
            </Button>
          </div>
        </Reveal>
      </div>
    );
  }

  const accounts = data?.data ?? [];
  const net = accounts.reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="mx-auto max-w-5xl">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Linked</p>
          <h1 className="display mt-2 text-4xl">Accounts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Balances refresh automatically every few hours.
          </p>
        </div>
        <Button size="sm" className="rounded-full shadow-pop" onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" /> Link account
        </Button>
      </Reveal>

      <Reveal className="mt-8">
        <SpotlightCard>
          <p className="kicker">Combined balance</p>
          <p className="display mt-2 text-4xl">
            <AnimatedNumber value={net} prefix="$" decimals={2} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{accounts.length} linked accounts</p>
        </SpotlightCard>
      </Reveal>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a, i) => (
          <Reveal key={a.id} delay={i * 0.06}>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ${TINTS[a.type] || "bg-muted"}`}>
                {ICONS[a.type] || <Wallet className="h-5 w-5" />}
              </span>
              <h2 className="mt-4 text-lg font-bold">{a.name}</h2>
              <p className="text-xs text-muted-foreground">
                {a.type} · {a.numberLast4 ? `•••• ${a.numberLast4}` : "••••"}
              </p>
              <p
                className={`figure mt-4 text-2xl font-semibold ${
                  Number(a.balance) < 0 ? "text-primary" : "text-foreground"
                }`}
              >
                {money(Number(a.balance))}
              </p>
            </div>
          </Reveal>
        ))}
        </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link new account</DialogTitle>
            <DialogDescription>Add a checking, credit, or savings account to track your balance.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Account name</Label>
              <Input
                id="name"
                placeholder="e.g. Chase Checking"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Account type</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v as any })} >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="balance">Starting balance</Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.balance}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, balance: value === '' ? '' : Number(value) })
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last4">Last 4 digits (optional)</Label>
              <Input
                id="last4"
                placeholder="1234"
                maxLength={4}
                value={formData.numberLast4}
                onChange={(e) => setFormData({ ...formData, numberLast4: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Linking..." : "Link account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}