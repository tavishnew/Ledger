import { createFileRoute, Outlet, Link, redirect } from "@tanstack/react-router";
import { Bell, Plus, Search, LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import {
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { onAuthChange, getCurrentUser, logOut, supabase, type User } from "@/lib/supabase";

interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      throw redirect({ to: '/signin' })
    }
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const notifications: Notification[] = [
    { id: 1, title: "Budget warning", description: "Food envelope at 85% — $120 left for the month", time: "2h ago", read: false },
    { id: 2, title: "Goal progress", description: "Emergency fund reached 60% ($3,000 of $5,000)", time: "1d ago", read: false },
    { id: 3, title: "Weekly recap", description: "You spent 12% less this week. Great job!", time: "3d ago", read: true },
  ];

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | null = null;

    async function initAuth() {
      const currentUser = await getCurrentUser();
      if (!mounted) return;
      setUser(currentUser);

      unsubscribe = onAuthChange((u) => {
        if (!mounted) return;
        setUser(u);
      });
    }

    initAuth();
    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await logOut();
    navigate({ to: "/signin" });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <DashboardSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <SidebarTrigger className="rounded-full" />
              <div className="relative ml-auto hidden w-64 md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search transactions" className="h-10 rounded-full pl-9" />
              </div>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </Button>
              <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" aria-label="Notifications">
                    <Bell className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80" align="end" sideOffset={8}>
                  <DropdownMenuLabel className="font-semibold">Notifications</DropdownMenuLabel>
                  {notifications.map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      className={`flex items-start gap-3 p-3 ${!n.read ? "bg-accent/50" : ""}`}
                      onClick={() => setNotificationsOpen(false)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs text-muted-foreground">{n.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                      </div>
                      {!n.read && <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-center text-primary text-sm" onClick={() => setNotificationsOpen(false)}>
                    Mark all as read
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button asChild size="sm" className="rounded-full shadow-pop">
                <Link to="/dashboard/transactions">
                  <Plus className="h-4 w-4" />
                  Add
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="h-9 w-9 border border-border cursor-pointer">
                    <AvatarFallback className="bg-teal/20 text-sm font-bold text-teal">
                      {user?.email?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48" align="end" sideOffset={8}>
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-sm font-medium">{user?.email?.split('@')[0] ?? "User"}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings" className="flex w-full items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="flex w-full items-center gap-2 text-destructive">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
