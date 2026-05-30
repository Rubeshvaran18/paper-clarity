import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listCitations } from "@/lib/generation.functions";

export const Route = createFileRoute("/app/citations")({ component: CitationsPage });

function CitationsPage() {
  const list = useServerFn(listCitations);
  const q = useQuery({ queryKey: ["citations", "all"], queryFn: () => list({ data: {} }) });
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Citation Graph</h1>
        <p className="mt-1 text-sm text-muted-foreground">All works referenced across your library.</p>
      </div>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No citations extracted yet — open a paper from <Link to="/app/papers" className="text-primary hover:underline">My Papers</Link> and click Extract citations.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-card">
          <ul className="divide-y divide-border">
            {(q.data ?? []).map((c: any) => (
              <li key={c.id} className="p-4">
                <div className="text-sm font-medium">{c.cited_title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{c.cited_authors ?? "—"}{c.year ? ` · ${c.year}` : ""}</div>
                {c.relation && <div className="mt-1.5 text-xs italic text-muted-foreground">{c.relation}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}