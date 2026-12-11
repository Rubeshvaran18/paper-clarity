import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPresentations, deletePresentation, generatePresentation } from "@/lib/generation.functions";
import { useSelectedPaper } from "@/components/app/PaperSelection";
import { Button } from "@/components/ui/button";
import { Trash2, Play, Loader2, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect, useRef } from "react";
import { SlideViewer } from "@/components/app/SlideViewer";

export const Route = createFileRoute("/app/presentations")({ head: () => ({ meta: [{ title: "Presentations | Papertwin" }, { name: "description", content: "Create and present AI-generated slide decks from your selected research paper." }, { property: "og:title", content: "Presentations | Papertwin" }, { property: "og:description", content: "Create and present AI-generated slide decks from your selected research paper." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }), component: PresentationsPage });

function PresentationsPage() {
  const list = useServerFn(listPresentations);
  const del = useServerFn(deletePresentation);
  const gen = useServerFn(generatePresentation);
  const qc = useQueryClient();
  const { paper, isLoading: papersLoading } = useSelectedPaper();
  const paperId = paper?.id;
  const q = useQuery({ queryKey: ["presentations"], queryFn: () => list() });
  const delM = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["presentations"] }); },
    onError: (error: Error) => toast.error(error.message),
  });
  const genM = useMutation({
    mutationFn: () => {
      if (!paperId) throw new Error("Select a paper first");
      return gen({ data: { paperId } });
    },
    onSuccess: () => { toast.success("Presentation generated"); qc.invalidateQueries({ queryKey: ["presentations"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const [viewing, setViewing] = useState<any>(null);

  const forPaper = (q.data ?? []).filter((p: any) => p.paper_id === paperId);
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current) return;
    if (papersLoading || q.isLoading || q.isError) return;
    if (!paperId) return;
    if (forPaper.length > 0) return;
    autoRan.current = true;
    genM.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId, q.data, q.isLoading, q.isError, papersLoading]);

  const noPaper = !papersLoading && !paperId;
  const list_ = paperId ? forPaper : (q.data ?? []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Presentations</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {paper ? (
              <>Auto-generated from your selected paper · <span className="font-medium text-foreground">{paper.title}</span></>
            ) : "AI-generated slide decks from your uploaded papers."}
          </p>
        </div>
        {paperId && (
          <Button variant="outline" size="sm" className="rounded-full" disabled={genM.isPending} onClick={() => genM.mutate()}>
            {genM.isPending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5" />}
            {genM.isPending ? "Generating…" : "Generate another deck"}
          </Button>
        )}
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>. A polished presentation will be generated automatically from it.
        </div>
      )}

      {q.isError && <div role="alert" className="text-sm text-destructive">Couldn't load saved presentations.<Button variant="outline" className="ml-3" onClick={() => void q.refetch()}>Retry</Button></div>}
      {genM.isError && <div role="alert" className="text-sm text-destructive">{genM.error.message}</div>}

      {genM.isPending && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Analyzing your paper and building a professional slide deck…
        </div>
      )}

      {q.isLoading || papersLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : list_.length === 0 && !genM.isPending && paperId ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          <FileText className="mx-auto h-6 w-6 text-muted-foreground" />
          <div className="mt-2">No presentation saved for <span className="font-medium text-foreground">{paper?.title}</span>.</div>
        </div>
      ) : (
        <div className="space-y-5">
          {list_.map((p: any) => (
            <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-semibold">{p.title}</div>
                <div className="flex items-center gap-1">
                  <Button size="sm" onClick={() => setViewing(p)} className="rounded-full bg-gradient-primary"><Play className="mr-2 h-3.5 w-3.5" /> Present</Button>
                  <Button variant="ghost" size="icon" onClick={() => delM.mutate(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {(p.slides ?? []).map((s: any, i: number) => (
                  <div key={i} className="rounded-xl border border-border bg-background p-4">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Slide {i + 1}</div>
                    <div className="mt-1 text-sm font-medium">{s.title}</div>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                      {(s.bullets ?? []).map((b: string, k: number) => <li key={k}>{b}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <SlideViewer open={!!viewing} onOpenChange={(v) => !v && setViewing(null)} title={viewing?.title ?? ""} slides={viewing?.slides ?? []} />
    </div>
  );
}