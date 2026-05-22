import { createFileRoute } from "@tanstack/react-router";
import { Download, Maximize2, GitBranch, Network, Clock, Layers, Columns3, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { visualTypes } from "@/lib/mock-data";

export const Route = createFileRoute("/app/visuals")({ component: VisualsPage });

const ICONS: Record<string, any> = { GitBranch, Network, Clock, Layers, Columns3, PieChart };

function VisualsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visual Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every diagram, mind map, and chart Papertwin has generated for you</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {visualTypes.map((v) => {
          const Icon = ICONS[v.icon];
          return (
            <button key={v.type} className={`group rounded-2xl border border-border bg-gradient-to-br ${v.gradient} p-4 text-left text-white shadow-card transition hover:-translate-y-1 hover:shadow-elegant`}>
              <Icon className="h-5 w-5" />
              <div className="mt-3 text-xs uppercase tracking-wider opacity-80">{v.type}</div>
              <div className="mt-1 text-xl font-semibold">{v.count}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-elegant">
            <div className="relative h-52 overflow-hidden bg-gradient-to-br from-primary/15 via-card to-card p-5">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{["Flowchart", "Architecture", "Mind Map"][i % 3]}</div>
              <div className="mt-1 text-sm font-medium">Visualization {i + 1}</div>
              <div className="mt-5 space-y-2">
                {Array.from({ length: 4 }).map((_, k) => (
                  <div key={k} className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-gradient-primary" style={{ opacity: 0.4 + k * 0.15 }} />
                    <div className="h-1.5 flex-1 rounded-full bg-muted" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">From: Attention Is All You Need</div>
                <div className="text-[11px] text-muted-foreground">Generated 2h ago</div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8"><Maximize2 className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}