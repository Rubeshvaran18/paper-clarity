import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listVisuals } from "@/lib/generation.functions";
import { Mermaid } from "@/components/app/Mermaid";

export const Route = createFileRoute("/app/visuals")({ component: VisualsPage });

function VisualsPage() {
  const list = useServerFn(listVisuals);
  const q = useQuery({ queryKey: ["visuals", "all"], queryFn: () => list({ data: {} }) });
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visual Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">All AI-generated diagrams from your papers.</p>
      </div>
      {q.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[1,2,3,4].map(i => <div key={i} className="h-64 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No diagrams yet — open a paper and generate one from the <Link to="/app/papers" className="text-primary hover:underline">Papers</Link> tab.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(q.data ?? []).map((v: any) => (
            <Link key={v.id} to="/app/papers/$paperId" params={{ paperId: v.paper_id }} className="block rounded-2xl border border-border bg-card p-4 shadow-card hover:shadow-elegant transition">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{v.type}</div>
                  <div className="text-sm font-medium">{v.title}</div>
                </div>
              </div>
              <div className="rounded-xl bg-background p-3"><Mermaid chart={v.content?.mermaid ?? ""} id={v.id} /></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}