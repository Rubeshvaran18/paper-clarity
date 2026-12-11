import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Filter, Grid3x3, List, Search, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { PaperCard } from "@/components/app/PaperCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { listPapers, deletePaper } from "@/lib/papers.functions";

export const Route = createFileRoute("/app/papers")({ head: () => ({ meta: [{ title: "My Papers | Papertwin" }, { name: "description", content: "Manage and explore your uploaded research papers in Papertwin." }, { property: "og:title", content: "My Papers | Papertwin" }, { property: "og:description", content: "Manage and explore your uploaded research papers in Papertwin." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }), component: PapersRoute });

function PapersRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return pathname.startsWith("/app/papers/") ? <Outlet /> : <PapersPage />;
}

function PapersPage() {
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const list = useServerFn(listPapers);
  const del = useServerFn(deletePaper);
  const qc = useQueryClient();
  const papersQ = useQuery({ queryKey: ["papers"], queryFn: () => list() });
  const delM = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Paper deleted"); qc.invalidateQueries({ queryKey: ["papers"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  const papers = papersQ.data ?? [];
  const filtered = papers.filter((p: any) =>
    p.title.toLowerCase().includes(q.toLowerCase()) ||
    (p.authors ?? []).some((author: string) => author.toLowerCase().includes(q.toLowerCase())) ||
    (p.tags ?? []).some((t: string) => t.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Papers</h1>
        <p className="mt-1 text-sm text-muted-foreground">{papers.length} paper{papers.length === 1 ? "" : "s"} in your library</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title, tag, or author…" className="h-10 rounded-xl pl-9" />
        </div>
        <Button variant="outline" className="rounded-xl"><Filter className="mr-2 h-4 w-4" /> Filters</Button>
        <div className="flex items-center rounded-xl border border-border bg-card p-0.5">
          <button onClick={() => setView("grid")} className={`rounded-lg p-1.5 ${view === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><Grid3x3 className="h-4 w-4" /></button>
          <button onClick={() => setView("list")} className={`rounded-lg p-1.5 ${view === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><List className="h-4 w-4" /></button>
        </div>
      </div>

      {papersQ.isError ? <div role="alert" className="text-sm text-destructive">{papersQ.error.message}<Button variant="outline" className="ml-3" onClick={() => void papersQ.refetch()}>Retry</Button></div> : papersQ.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No papers yet — <Link to="/app" className="text-primary hover:underline">upload one</Link> to get started.
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p: any) => <PaperCard key={p.id} paper={p} />)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Authors</th><th className="px-4 py-3">Year</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => (
                <tr key={p.id} className="border-b border-border last:border-0 transition hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium"><Link to="/app/papers/$paperId" params={{ paperId: p.id }} className="hover:text-primary">{p.title}</Link></td>
                  <td className="px-4 py-3 text-muted-foreground">{(p.authors ?? [])[0] ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.year ?? "—"}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{p.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => { if (confirm("Delete this paper?")) delM.mutate(p.id); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}