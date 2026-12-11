import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Loader2, ScanSearch, Table2, BarChart3, ImageIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useSelectedPaper } from "@/components/app/PaperSelection";
import { listPaperFigures, explainFigure, type ExtractedFigure } from "@/lib/figures.functions";

export const Route = createFileRoute("/app/figures")({
  component: FiguresPage,
  head: () => ({
    meta: [
      { title: "Smart Figure Interpreter — Papertwin" },
      { name: "description", content: "Automatically detect and explain every figure, graph, chart and table in your research paper." },
      { property: "og:title", content: "Smart Figure Interpreter — Papertwin" },
      { property: "og:description", content: "AI explanations for the figures, graphs and tables in your uploaded paper." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function iconFor(kind: string) {
  if (kind === "table") return Table2;
  if (kind === "graph") return BarChart3;
  return ImageIcon;
}

function FiguresPage() {
  const listFn = useServerFn(listPaperFigures);
  const explainFn = useServerFn(explainFigure);

  const { paper, isLoading: papersLoading } = useSelectedPaper();
  const paperId = paper?.id;

  const figuresQ = useQuery({
    queryKey: ["figures", paperId ?? "none"],
    queryFn: () => {
      if (!paperId) throw new Error("Select a paper first");
      return listFn({ data: { paperId } });
    },
    enabled: !!paperId,
  });

  const [selected, setSelected] = useState<ExtractedFigure | null>(null);
  const [explanation, setExplanation] = useState<string>("");
  const [cache] = useState(new Map<string, string>());

  const explainM = useMutation({
    mutationFn: (f: ExtractedFigure) => {
      if (!paperId) throw new Error("Select a paper first");
      return explainFn({ data: { paperId, figure: { kind: f.kind, number: f.number, caption: f.caption, context: f.context } } });
    },
    onSuccess: (r, f) => { cache.set(f.key, r.explanation); setExplanation(r.explanation); },
  });

  function openFigure(f: ExtractedFigure) {
    setSelected(f);
    const cached = cache.get(f.key);
    if (cached) { setExplanation(cached); return; }
    setExplanation("");
    explainM.mutate(f);
  }

  const noPaper = !papersLoading && !paperId;
  const figures = figuresQ.data?.figures ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Smart Figure Interpreter</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {paper ? (
            <>Figures, tables and graphs detected in <span className="font-medium text-foreground">{paper.title}</span>. Click any item for an AI explanation.</>
          ) : "AI explanations for every figure, table and graph in your uploaded paper."}
        </p>
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>.
        </div>
      )}

      {paperId && figuresQ.isLoading && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" /> Scanning your paper for figures, tables and graphs…
        </div>
      )}

      {figuresQ.isError && <div role="alert" className="text-sm text-destructive">{figuresQ.error.message}<Button variant="outline" className="ml-3" onClick={() => void figuresQ.refetch()}>Retry</Button></div>}

      {paperId && !figuresQ.isLoading && !figuresQ.isError && figures.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
          <ScanSearch className="mx-auto h-8 w-8 text-muted-foreground" />
          <div className="mt-3 text-sm text-muted-foreground">No figures, graphs, tables, or images were found in this research paper.</div>
        </div>
      )}

      {figures.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {figures.map((f) => {
            const Icon = iconFor(f.kind);
            return (
              <button
                key={f.key}
                onClick={() => openFigure(f)}
                className="group rounded-2xl border border-border bg-card p-4 text-left shadow-card transition hover:shadow-elegant"
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{f.kind}{f.number ? ` · ${f.number}` : ""}</div>
                </div>
                <div className="line-clamp-3 text-sm">{f.caption}</div>
                <div className="mt-3 text-[11px] text-primary opacity-0 transition group-hover:opacity-100">Explain with AI →</div>
              </button>
            );
          })}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogTitle className="text-sm">
            {selected ? `${selected.kind[0].toUpperCase()}${selected.kind.slice(1)}${selected.number ? ` ${selected.number}` : ""}` : ""}
          </DialogTitle>
          {selected && (
            <div className="space-y-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">{selected.caption}</div>
              <div className="min-h-[6rem] text-sm">
                {explainM.isPending && !explanation ? (
                  <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Interpreting…</div>
                ) : explanation ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown>{explanation}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground">No explanation yet.</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}