import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { listCitations } from "@/lib/generation.functions";
import { listPapers } from "@/lib/papers.functions";
import { CitationGraph, type CitationNode } from "@/components/app/CitationGraph";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/app/citations")({ component: CitationsPage });

function CitationsPage() {
  const list = useServerFn(listCitations);
  const papersFn = useServerFn(listPapers);
  const q = useQuery({ queryKey: ["citations", "all"], queryFn: () => list({ data: {} }) });
  const papersQ = useQuery({ queryKey: ["papers"], queryFn: () => papersFn() });

  const [search, setSearch] = useState("");
  const [yearMin, setYearMin] = useState<number | "">("");
  const [yearMax, setYearMax] = useState<number | "">("");
  const [selected, setSelected] = useState<CitationNode | null>(null);

  const paperMap = useMemo(() => {
    const m = new Map<string, string>();
    (papersQ.data ?? []).forEach((p: any) => m.set(p.id, p.title));
    return m;
  }, [papersQ.data]);

  const nodes: CitationNode[] = useMemo(() => {
    const s = search.toLowerCase().trim();
    return (q.data ?? [])
      .filter((c: any) => {
        if (yearMin !== "" && (c.year ?? 0) < yearMin) return false;
        if (yearMax !== "" && c.year && c.year > yearMax) return false;
        if (!s) return true;
        return c.cited_title?.toLowerCase().includes(s) || c.cited_authors?.toLowerCase().includes(s) || c.relation?.toLowerCase().includes(s);
      })
      .map((c: any) => ({
        id: c.id,
        title: c.cited_title,
        authors: c.cited_authors,
        year: c.year,
        relation: c.relation,
        paperTitle: paperMap.get(c.paper_id) ?? "Unknown paper",
      }));
  }, [q.data, search, yearMin, yearMax, paperMap]);

  const empty = (q.data?.length ?? 0) === 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Citation Graph</h1>
        <p className="mt-1 text-sm text-muted-foreground">Interactive network of works referenced across your library.</p>
      </div>

      {empty && !q.isLoading ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No citations extracted yet — open a paper from <Link to="/app/papers" className="text-primary hover:underline">My Papers</Link> and click Extract citations.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, author, keyword…" className="pl-9 rounded-full" />
            </div>
            <Input type="number" placeholder="Year from" value={yearMin} onChange={(e) => setYearMin(e.target.value ? +e.target.value : "")} className="w-32 rounded-full" />
            <Input type="number" placeholder="Year to" value={yearMax} onChange={(e) => setYearMax(e.target.value ? +e.target.value : "")} className="w-32 rounded-full" />
            <Button variant="outline" size="sm" onClick={() => { setSearch(""); setYearMin(""); setYearMax(""); }} className="rounded-full">Reset</Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="rounded-2xl border border-border bg-card p-3 shadow-card">
              {q.isLoading ? (
                <div className="h-[560px] animate-pulse rounded-xl bg-muted" />
              ) : (
                <CitationGraph nodes={nodes} onSelect={setSelected} />
              )}
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              {selected ? (
                <div className="space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Selected citation</div>
                  <div className="text-sm font-semibold leading-snug">{selected.title}</div>
                  <div className="text-xs text-muted-foreground">{selected.authors ?? "—"}{selected.year ? ` · ${selected.year}` : ""}</div>
                  {selected.relation && <div className="mt-2 rounded-lg bg-accent/40 p-2 text-xs italic">{selected.relation}</div>}
                  <div className="mt-3 border-t border-border pt-3 text-xs">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Source paper</div>
                    <div className="mt-1">{selected.paperTitle}</div>
                  </div>
                  <a
                    href={`https://scholar.google.com/scholar?q=${encodeURIComponent(selected.title)}`}
                    target="_blank" rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" /> Look up on Google Scholar
                  </a>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">
                  Click a node to view its metadata, relation to the source paper, and lookup links.
                  <div className="mt-4 text-[10px] uppercase tracking-wider text-muted-foreground">Stats</div>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-accent/30 p-2"><div className="text-lg font-semibold text-foreground">{nodes.length}</div><div>Citations</div></div>
                    <div className="rounded-lg bg-accent/30 p-2"><div className="text-lg font-semibold text-foreground">{new Set(nodes.map((n) => n.paperTitle)).size}</div><div>Papers</div></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}