import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CandlestickChart,
  ArrowLeftRight,
  Wallet,
  Target,
  PieChart,
  Settings,
  LifeBuoy,
  MessageCircle,
  BookOpen,
  Send,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/site-chrome";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const MAIN = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard, exact: true },
  { title: "Portfolio", url: "/dashboard/portfolio", icon: CandlestickChart },
  { title: "Transactions", url: "/dashboard/transactions", icon: ArrowLeftRight },
  { title: "Accounts", url: "/dashboard/accounts", icon: Wallet },
] as const;

const PLAN = [
  { title: "Budgets", url: "/dashboard/budgets", icon: PieChart },
  { title: "Goals", url: "/dashboard/goals", icon: Target },
] as const;

const SYSTEM = [{ title: "Settings", url: "/dashboard/settings", icon: Settings }] as const;

export function DashboardSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname.startsWith(url);

  const section = (
    label: string,
    items: readonly { title: string; url: string; icon: typeof Wallet; exact?: boolean }[],
  ) => (
    <SidebarGroup key={label}>
      {!collapsed && <SidebarGroupLabel className="kicker">{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                isActive={isActive(item.url, item.exact)}
                className="rounded-xl data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary"
              >
                <Link to={item.url} className="flex items-center gap-2.5">
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="px-3 py-4">
        {collapsed ? (
          <Link
            to="/"
            className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-pop"
            aria-label="Pennywise home"
          >
            <span className="text-sm font-black">P</span>
          </Link>
        ) : (
          <Logo />
        )}
      </SidebarHeader>

      <SidebarContent>
        {section("Money", MAIN)}
        {section("Planning", PLAN)}
        {section("System", SYSTEM)}
      </SidebarContent>

      <SidebarFooter className="p-3">
        {!collapsed && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start rounded-2xl border border-border bg-surface-2/70 p-3 hover:bg-surface-2"
                aria-label="Need help?"
              >
                <div className="w-full flex flex-col items-start gap-1">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <LifeBuoy className="h-4 w-4 text-primary" /> Need a hand?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Weekly money reviews, guided setup and friendly support.
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="right" sideOffset={8} className="w-64">
              <DropdownMenuLabel className="font-semibold">Get help</DropdownMenuLabel>
              <DropdownMenuItem>
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat with support</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Guided setup tour</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="flex items-center gap-2">
                  <Send className="h-4 w-4" />
                  <span>Email us</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-center text-primary text-sm">
                View help center
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
