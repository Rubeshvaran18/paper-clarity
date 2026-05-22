import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Filter, Grid3x3, List, Search } from "lucide-react";
import { PaperCard } from "@/components/app/PaperCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { papers } from "@/lib/mock-data";

export const Route = createFileRoute("/app/papers")({
  component: PapersPage,
});

function PapersPage() {
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const filtered = papers.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()) || p.tags.some((t) => t.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Papers</h1>
        <p className="mt-1 text-sm text-muted-foreground">{papers.length} papers in your library</p>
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

      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => <PaperCard key={p.id} paper={p} />)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Authors</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Citations</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 transition hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.authors[0]}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.year}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{p.status}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{p.citations.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}