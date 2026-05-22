import { Bell, Moon, Search, Sun, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/lib/theme";

export function Topbar({ onMenu }: { onMenu?: () => void }) {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-6">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenu}>
        <Menu className="h-5 w-5" />
      </Button>
      <div className="relative flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search papers, authors, concepts…"
          className="h-10 rounded-xl border-border bg-card pl-9 focus-visible:ring-primary/40"
        />
        <kbd className="absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline-block">⌘K</kbd>
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" className="relative rounded-full">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
        </Button>
        <div className="ml-1 flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 shadow-card">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-primary text-xs font-semibold text-white">AR</div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-medium leading-none">Aria Reyes</div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">Pro plan</div>
          </div>
        </div>
      </div>
    </header>
  );
}