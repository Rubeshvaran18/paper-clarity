import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, FileText, MessageSquare, Images,
  Presentation, Settings, Sparkles, Plus, GraduationCap, ScanSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const nav: { to: string; label: string; icon: any; exact?: boolean }[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/papers", label: "My Papers", icon: FileText },
  { to: "/app/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/app/infographic", label: "Visual Image Generator", icon: Images },
  { to: "/app/figures", label: "Smart Figure Interpreter", icon: ScanSearch },
  { to: "/app/presentations", label: "Presentations", icon: Presentation },
  { to: "/app/thesis", label: "Auto Thesis", icon: GraduationCap },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string, exact?: boolean) => (exact ? pathname === to : pathname === to || pathname.startsWith(to + "/"));
  return (
    <div className="flex h-full w-full flex-col bg-sidebar">
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary shadow-glow">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-none">Papertwin</div>
          <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">Pro plan</div>
        </div>
      </div>

      <div className="p-3">
        <Button asChild size="sm" className="w-full justify-start rounded-xl bg-gradient-primary shadow-elegant hover:opacity-95">
          <Link to="/app" onClick={onNavigate}>
            <Plus className="mr-2 h-4 w-4" /> New paper
          </Link>
        </Button>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 pb-4">
        {nav.map((n) => {
          const active = isActive(n.to, n.exact);
          return (
            <Link
              key={n.to}
              to={n.to as any}
              onClick={onNavigate}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all ${
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
              }`}
            >
              <n.icon className={`h-4 w-4 transition-colors ${active ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`} />
              {n.label}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl border border-sidebar-border bg-gradient-soft p-4">
        <div className="text-xs font-medium">Storage</div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background/60">
          <div className="h-full w-2/3 rounded-full bg-gradient-primary" />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>6.4 / 10 GB</span>
          <button className="font-medium text-primary hover:underline">Upgrade</button>
        </div>
      </div>
    </div>
  );
}

export function AppSidebar({ mobileOpen, onMobileOpenChange }: { mobileOpen?: boolean; onMobileOpenChange?: (open: boolean) => void }) {
  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:flex md:flex-col">
        <SidebarInner />
      </aside>
      <Sheet open={!!mobileOpen} onOpenChange={(o) => onMobileOpenChange?.(o)}>
        <SheetContent side="left" className="w-72 p-0 md:hidden" aria-describedby={undefined}>
          <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
          <SidebarInner onNavigate={() => onMobileOpenChange?.(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}