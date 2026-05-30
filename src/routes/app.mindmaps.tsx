import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listVisuals } from "@/lib/generation.functions";
import { Mermaid } from "@/components/app/Mermaid";

export const Route = createFileRoute("/app/mindmaps")({ component: MindMapsPage });

function MindMapsPage() {
  const list = useServerFn(listVisuals);
  const q = useQuery({ queryKey: ["visuals", "mindmap"], queryFn: () => list({ data: {} }) });
  const items = (q.data ?? []).filter((v: any) => v.type === "mindmap");
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mind Maps</h1>
        <p className="mt-1 text-sm text-muted-foreground">Visual concept maps from your papers.</p>
      </div>
      {q.isLoading ? <div className="h-64 animate-pulse rounded-2xl bg-muted" /> : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No mind maps yet — open a paper from <Link to="/app/papers" className="text-primary hover:underline">My Papers</Link> and generate one.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((v: any) => (
            <div key={v.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="mb-3 text-sm font-medium">{v.title}</div>
              <div className="rounded-xl bg-background p-3"><Mermaid chart={v.content?.mermaid ?? ""} id={v.id} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}