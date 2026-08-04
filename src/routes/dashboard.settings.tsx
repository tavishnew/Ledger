import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, User, Mail, DollarSign, Calendar, Bell, AlertTriangle } from "lucide-react";

import { Reveal } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api-client";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Pennywise" },
      {
        name: "description",
        content: "Manage your Pennywise profile, currency, alerts and notification preferences.",
      },
      { property: "og:title", content: "Settings — Pennywise" },
      { property: "og:description", content: "Profile, currency and notification preferences." },
    ],
  }),
  component: SettingsPage,
});

const TOGGLES = [
  { label: "Weekly money recap", desc: "A Sunday email with the week in numbers.", key: "weeklyRecap" },
  { label: "Budget warnings", desc: "Ping me when an envelope hits 80%.", key: "budgetWarnings" },
  { label: "Portfolio alerts", desc: "Notify on ±5% single-day moves.", key: "portfolioAlerts" },
];

function SettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState("Alex Rivera");
  const [email, setEmail] = useState("alex@pennywise.app");
  const [currency, setCurrency] = useState("USD ($)");
  const [monthStart, setMonthStart] = useState("1st");
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    weeklyRecap: true,
    budgetWarnings: true,
    portfolioAlerts: false,
  });

  // In a real app, this would come from a user profile endpoint
  const userProfile = {
    displayName: "Alex Rivera",
    email: "alex@pennywise.app",
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Would call api to update profile
      await new Promise(r => setTimeout(r, 500));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      toast({ title: "Settings saved", description: "Your preferences have been updated." });
    },
    onError: () => {
      toast({ title: "Failed to save", description: "Please try again.", variant: "destructive" });
    },
  });

  const handleNotificationToggle = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal>
        <p className="kicker">Preferences</p>
        <h1 className="display mt-2 text-4xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Make Pennywise feel like yours.</p>
      </Reveal>

      <Reveal className="mt-8">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 border border-border">
              <AvatarFallback className="bg-teal/20 text-base font-bold text-teal">
                {userProfile.displayName?.charAt(0) ?? "A"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold">{userProfile.displayName}</h2>
              <p className="text-xs text-muted-foreground">{userProfile.email}</p>
            </div>
            <Button variant="outline" size="sm" className="ml-auto rounded-full">
              Change photo
            </Button>
          </div>

          <Separator className="my-6" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start">Month starts on</Label>
              <Input
                id="start"
                value={monthStart}
                onChange={(e) => setMonthStart(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-6" delay={0.06}>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-bold">Notifications</h2>
          <div className="mt-4 divide-y divide-border">
            {TOGGLES.map((t) => (
              <div key={t.label} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{t.desc}</p>
                </div>
                <Switch
                  checked={notifications[t.key as keyof typeof notifications]}
                  onCheckedChange={() => handleNotificationToggle(t.key as keyof typeof notifications)}
                />
              </div>
            ))}
          </div>
          <Button
            className="mt-6 rounded-full shadow-pop"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </Reveal>
    </div>
  );
}