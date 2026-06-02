import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, MessageSquare, Network, Share2, BookOpen, Sparkles, Loader2, Trash2, Play } from "lucide-react";
import { useState } from "react";
import { SlideViewer } from "@/components/app/SlideViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { getPaper, deletePaper } from "@/lib/papers.functions";
import {
  listVisuals, generateVisual, listFlashcards, generateFlashcards,
  listCitations, extractCitations, listPresentations, generatePresentation, deleteVisual,
} from "@/lib/generation.functions";
import { Mermaid } from "@/components/app/Mermaid";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/papers/$paperId")({
  component: PaperDetail,
  notFoundComponent: () => <div className="p-6">Paper not found.</div>,
});

function PaperDetail() {
  const { paperId } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const get = useServerFn(getPaper);
  const del = useServerFn(deletePaper);
  const paperQ = useQuery({
    queryKey: ["paper", paperId],
    queryFn: () => get({ data: { id: paperId } }),
    refetchInterval: (q) => (q.state.data && (q.state.data as any).status === "processing" ? 3000 : false),
  });

  const delM = useMutation({
    mutationFn: () => del({ data: { id: paperId } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["papers"] }); navigate({ to: "/app/papers" }); },
  });

  if (paperQ.isLoading) return <div className="mx-auto max-w-7xl p-6"><div className="h-40 animate-pulse rounded-2xl bg-muted" /></div>;
  if (paperQ.error) return <div className="mx-auto max-w-7xl p-6 text-sm text-red-600">{(paperQ.error as Error).message}</div>;
  const paper: any = paperQ.data;
  if (!paper) return null;

  const processing = paper.status === "processing" || paper.status === "queued";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link to="/app/papers" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to papers
      </Link>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary to-primary/60 p-6 text-white shadow-elegant">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] backdrop-blur">
              {paper.journal ?? "Research"} {paper.year ? `· ${paper.year}` : ""} {paper.pages ? `· ${paper.pages} pages` : ""}
            </div>
            <h1 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">{paper.title}</h1>
            <p className="mt-2 text-sm text-white/85">{(paper.authors ?? []).join(", ") || "Unknown authors"}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(paper.tags ?? []).map((t: string) => (
                <span key={t} className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] backdrop-blur">{t}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25 border-0"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
            <Button size="sm" variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25 border-0" onClick={() => { if (confirm("Delete this paper?")) delM.mutate(); }}><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
          </div>
        </div>
      </div>

      {processing && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <div className="text-sm">AI is reading your paper… {paper.progress ?? 0}%</div>
        </div>
      )}
      {paper.status === "error" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          {paper.error ?? "Processing failed"}
        </div>
      )}

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="rounded-xl bg-card p-1 shadow-card overflow-x-auto">
          <TabsTrigger value="summary" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Summary</TabsTrigger>
          <TabsTrigger value="visuals" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Visuals</TabsTrigger>
          <TabsTrigger value="flashcards" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Flashcards</TabsTrigger>
          <TabsTrigger value="citations" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Citations</TabsTrigger>
          <TabsTrigger value="slides" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Slides</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-6 space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-5">
              {paper.abstract && <Section title="Abstract" body={paper.abstract} />}
              {paper.summary && <Section title="Plain-English Summary" body={paper.summary} highlight />}
              {paper.methodology && <Section title="Methodology" body={paper.methodology} />}
              {paper.results && <Section title="Results" body={paper.results} />}
              {paper.conclusion && <Section title="Conclusion" body={paper.conclusion} />}
            </div>
            <div className="space-y-5">
              {(paper.key_takeaways ?? []).length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="text-sm font-semibold">Key takeaways</div>
                  <ul className="mt-3 space-y-2">
                    {paper.key_takeaways.map((t: string) => (
                      <li key={t} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-primary" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(paper.keywords ?? []).length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                  <div className="text-sm font-semibold">Keywords</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {paper.keywords.map((k: string) => (
                      <span key={k} className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-accent-foreground">{k}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="rounded-2xl border border-border bg-gradient-soft p-5">
                <div className="text-sm font-semibold">Quick actions</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to="/app/chat" search={{ paperId } as any} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><MessageSquare className="h-3.5 w-3.5 text-primary" /> Ask AI</Link>
                  <Link to="/app/flashcards" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><BookOpen className="h-3.5 w-3.5 text-primary" /> Flashcards</Link>
                  <Link to="/app/mindmaps" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><Network className="h-3.5 w-3.5 text-primary" /> Mind map</Link>
                  <Link to="/app/visuals" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><FileText className="h-3.5 w-3.5 text-primary" /> Diagrams</Link>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visuals" className="mt-6"><PaperVisualsTab paperId={paperId} ready={!processing} /></TabsContent>
        <TabsContent value="flashcards" className="mt-6"><PaperFlashcardsTab paperId={paperId} ready={!processing} /></TabsContent>
        <TabsContent value="citations" className="mt-6"><PaperCitationsTab paperId={paperId} ready={!processing} /></TabsContent>
        <TabsContent value="slides" className="mt-6"><PaperSlidesTab paperId={paperId} ready={!processing} /></TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ title, body, highlight }: { title: string; body: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border border-border p-5 shadow-card ${highlight ? "bg-gradient-soft" : "bg-card"}`}>
      <div className="text-sm font-semibold">{title}</div>
      <div className="prose prose-sm dark:prose-invert mt-2 max-w-none text-sm leading-relaxed text-muted-foreground">
        <ReactMarkdown>{body}</ReactMarkdown>
      </div>
    </div>
  );
}

const VISUAL_TYPES: Array<{ type: "flowchart" | "mindmap" | "architecture" | "timeline" | "comparison"; label: string }> = [
  { type: "flowchart", label: "Flowchart" },
  { type: "mindmap", label: "Mind Map" },
  { type: "architecture", label: "Architecture" },
  { type: "timeline", label: "Timeline" },
  { type: "comparison", label: "Comparison" },
];

function PaperVisualsTab({ paperId, ready }: { paperId: string; ready: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(listVisuals);
  const gen = useServerFn(generateVisual);
  const del = useServerFn(deleteVisual);
  const q = useQuery({ queryKey: ["visuals", paperId], queryFn: () => list({ data: { paperId } }) });
  const m = useMutation({
    mutationFn: (type: any) => gen({ data: { paperId, type } }),
    onSuccess: () => { toast.success("Diagram generated"); qc.invalidateQueries({ queryKey: ["visuals", paperId] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const delM = useMutation({ mutationFn: (id: string) => del({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["visuals", paperId] }) });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {VISUAL_TYPES.map((v) => (
          <Button key={v.type} variant="outline" disabled={!ready || m.isPending} onClick={() => m.mutate(v.type)} className="rounded-full">
            {m.isPending && m.variables === v.type ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5 text-primary" />}
            Generate {v.label}
          </Button>
        ))}
      </div>
      {q.isLoading ? <div className="h-40 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">No diagrams yet — generate one above.</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(q.data ?? []).map((v: any) => (
            <div key={v.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{v.type}</div>
                  <div className="text-sm font-medium">{v.title}</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => delM.mutate(v.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="rounded-xl bg-background p-3"><Mermaid chart={v.content?.mermaid ?? ""} id={v.id} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PaperFlashcardsTab({ paperId, ready }: { paperId: string; ready: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(listFlashcards);
  const gen = useServerFn(generateFlashcards);
  const q = useQuery({ queryKey: ["flashcards", paperId], queryFn: () => list({ data: { paperId } }) });
  const m = useMutation({
    mutationFn: () => gen({ data: { paperId, count: 10 } }),
    onSuccess: () => { toast.success("Flashcards ready"); qc.invalidateQueries({ queryKey: ["flashcards", paperId] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  return (
    <div className="space-y-4">
      <Button disabled={!ready || m.isPending} onClick={() => m.mutate()} className="rounded-full bg-gradient-primary">
        {m.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Generate 10 flashcards
      </Button>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">No flashcards yet.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {(q.data ?? []).map((c: any) => <FlashCard key={c.id} card={c} />)}
        </div>
      )}
    </div>
  );
}

function FlashCard({ card }: { card: any }) {
  return (
    <details className="group rounded-2xl border border-border bg-card p-4 shadow-card">
      <summary className="cursor-pointer list-none">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{card.difficulty}</div>
        <div className="mt-1 text-sm font-medium">{card.question}</div>
        <div className="mt-2 text-[11px] text-primary group-open:hidden">Reveal answer →</div>
      </summary>
      <div className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{card.answer}</div>
    </details>
  );
}

function PaperCitationsTab({ paperId, ready }: { paperId: string; ready: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(listCitations);
  const ext = useServerFn(extractCitations);
  const q = useQuery({ queryKey: ["citations", paperId], queryFn: () => list({ data: { paperId } }) });
  const m = useMutation({
    mutationFn: () => ext({ data: { paperId } }),
    onSuccess: () => { toast.success("Citations extracted"); qc.invalidateQueries({ queryKey: ["citations", paperId] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  return (
    <div className="space-y-4">
      <Button disabled={!ready || m.isPending} onClick={() => m.mutate()} className="rounded-full bg-gradient-primary">
        {m.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Extract citations
      </Button>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">No citations extracted yet.</div>
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-card">
          <ul className="divide-y divide-border">
            {(q.data ?? []).map((c: any) => (
              <li key={c.id} className="p-4">
                <div className="text-sm font-medium">{c.cited_title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{c.cited_authors ?? "—"}{c.year ? ` · ${c.year}` : ""}</div>
                {c.relation && <div className="mt-1.5 text-xs text-muted-foreground italic">{c.relation}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PaperSlidesTab({ paperId, ready }: { paperId: string; ready: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(listPresentations);
  const gen = useServerFn(generatePresentation);
  const q = useQuery({ queryKey: ["presentations", paperId], queryFn: () => list().then((arr: any[]) => arr.filter((p) => p.paper_id === paperId)) });
  const m = useMutation({
    mutationFn: () => gen({ data: { paperId } }),
    onSuccess: () => { toast.success("Presentation generated"); qc.invalidateQueries({ queryKey: ["presentations", paperId] }); qc.invalidateQueries({ queryKey: ["presentations"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const [viewing, setViewing] = useState<any>(null);
  return (
    <div className="space-y-4">
      <Button disabled={!ready || m.isPending} onClick={() => m.mutate()} className="rounded-full bg-gradient-primary">
        {m.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Generate slides
      </Button>
      {(q.data ?? []).map((p: any) => (
        <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold">{p.title}</div>
            <Button size="sm" onClick={() => setViewing(p)} className="rounded-full bg-gradient-primary"><Play className="mr-2 h-3.5 w-3.5" /> Present</Button>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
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
      <SlideViewer open={!!viewing} onOpenChange={(v) => !v && setViewing(null)} title={viewing?.title ?? ""} slides={viewing?.slides ?? []} />
    </div>
  );
}