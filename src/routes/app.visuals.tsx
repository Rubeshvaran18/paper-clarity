import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useMemo, useEffect, useRef } from "react";
import { listVisuals, generateVisualImage, regenerateVisualImage, deleteVisual, toggleVisualFavorite, autoGenerateVisualsForPaper } from "@/lib/generation.functions";
import { getLatestPaper } from "@/lib/papers.functions";
import { VisualCard } from "@/components/app/VisualCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Search, Wand2, ImageIcon, Star, FileText, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/visuals")({ component: VisualsPage });

const STYLES = [
  { id: "realistic", label: "Realistic" },
  { id: "vector", label: "Vector" },
  { id: "3d", label: "3D" },
  { id: "handdrawn", label: "Hand-drawn" },
  { id: "infographic", label: "Infographic" },
];

const CATEGORIES = [
  { id: "illustration", label: "Illustration" },
  { id: "molecular", label: "Molecular structure" },
  { id: "pathway", label: "Biological pathway" },
  { id: "cell", label: "Cell structure" },
  { id: "dna", label: "DNA / protein" },
  { id: "lab", label: "Lab diagram" },
  { id: "infographic", label: "Infographic" },
];

const SUGGESTIONS = [
  "Cross-section of a mitochondrion with labeled organelles",
  "CRISPR-Cas9 gene editing mechanism, step by step",
  "3D structure of a hemoglobin protein with heme groups highlighted",
  "Photosynthesis light and dark reactions pathway",
  "Neuron synapse showing neurotransmitter release",
  "Water cycle infographic with labeled stages",
];

function VisualsPage() {
  const list = useServerFn(listVisuals);
  const gen = useServerFn(generateVisualImage);
  const regen = useServerFn(regenerateVisualImage);
  const del = useServerFn(deleteVisual);
  const fav = useServerFn(toggleVisualFavorite);
  const auto = useServerFn(autoGenerateVisualsForPaper);
  const latestFn = useServerFn(getLatestPaper);
  const qc = useQueryClient();
  const latestQ = useQuery({ queryKey: ["latest-paper"], queryFn: () => latestFn() });
  const paperId: string | undefined = latestQ.data?.id;
  const q = useQuery({
    queryKey: ["visuals", paperId ?? "all"],
    queryFn: () => list({ data: paperId ? { paperId } : {} }),
    enabled: !latestQ.isLoading,
  });

  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("realistic");
  const [category, setCategory] = useState("illustration");
  const [search, setSearch] = useState("");
  const [showFavs, setShowFavs] = useState(false);
  const [filterStyle, setFilterStyle] = useState<string>("all");

  const genM = useMutation({
    mutationFn: () => gen({ data: { prompt, style, category, paperId } }),
    onSuccess: () => { toast.success("Visual generated"); setPrompt(""); qc.invalidateQueries({ queryKey: ["visuals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const regenM = useMutation({
    mutationFn: (id: string) => regen({ data: { id } }),
    onSuccess: () => { toast.success("Regenerated"); qc.invalidateQueries({ queryKey: ["visuals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const delM = useMutation({ mutationFn: (id: string) => del({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["visuals"] }) });
  const favM = useMutation({
    mutationFn: (v: { id: string; favorite: boolean }) => fav({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["visuals"] }),
  });
  const autoM = useMutation({
    mutationFn: () => auto({ data: { paperId: paperId!, style } }),
    onSuccess: (r: any) => { toast.success(`Generated ${r?.count ?? 0} visuals from your paper`); qc.invalidateQueries({ queryKey: ["visuals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  // Auto-run once when the user has a processed paper but no visuals yet for it.
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current) return;
    if (latestQ.isLoading || q.isLoading) return;
    if (!paperId) return;
    if ((q.data?.length ?? 0) > 0) return;
    autoRan.current = true;
    autoM.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperId, q.data, q.isLoading, latestQ.isLoading]);

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    return (q.data ?? []).filter((v: any) => {
      if (showFavs && !v.content?.favorite) return false;
      if (filterStyle !== "all" && v.content?.style !== filterStyle) return false;
      if (!s) return true;
      return v.title?.toLowerCase().includes(s) || v.type?.toLowerCase().includes(s) || v.content?.prompt?.toLowerCase().includes(s);
    });
  }, [q.data, search, showFavs, filterStyle]);

  const noPaper = !latestQ.isLoading && !paperId;
  const autoBusy = autoM.isPending;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visual Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {latestQ.data ? (
              <>Auto-generated from your latest paper · <span className="font-medium text-foreground">{latestQ.data.title}</span></>
            ) : "AI-generated scientific illustrations, diagrams, and infographics from your uploaded papers."}
          </p>
        </div>
        {paperId && (
          <Button variant="outline" size="sm" className="rounded-full" disabled={autoBusy} onClick={() => autoM.mutate()}>
            {autoBusy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-2 h-3.5 w-3.5" />}
            {autoBusy ? "Generating…" : "Regenerate set from paper"}
          </Button>
        )}
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>. Once processed, this library will automatically fill with scientifically accurate visuals from your paper.
        </div>
      )}

      {autoBusy && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Analyzing your paper and generating publication-quality visuals…
        </div>
      )}

      {/* Generator */}
      <div className="rounded-2xl border border-border bg-gradient-soft p-5 shadow-card">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Wand2 className="h-4 w-4 text-primary" /> Generate an extra visual
          {paperId && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"><FileText className="h-3 w-3" /> Linked to your paper</span>}
        </div>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the illustration you want — e.g. Cross-section of a plant cell with labeled organelles"
          className="mt-3 min-h-[80px] resize-none rounded-xl bg-card"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => setPrompt(s)} className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary hover:text-foreground transition">
              {s.length > 60 ? s.slice(0, 60) + "…" : s}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Category</div>
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setCategory(c.id)} className={`rounded-full px-2.5 py-1 text-[11px] transition ${category === c.id ? "bg-primary text-primary-foreground" : "bg-card border border-border hover:bg-accent"}`}>{c.label}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Style</div>
            <div className="flex flex-wrap gap-1">
              {STYLES.map((s) => (
                <button key={s.id} onClick={() => setStyle(s.id)} className={`rounded-full px-2.5 py-1 text-[11px] transition ${style === s.id ? "bg-primary text-primary-foreground" : "bg-card border border-border hover:bg-accent"}`}>{s.label}</button>
              ))}
            </div>
          </div>
          <div className="flex items-end justify-end">
            <Button disabled={!prompt.trim() || genM.isPending} onClick={() => genM.mutate()} className="rounded-full bg-gradient-primary">
              {genM.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {genM.isPending ? "Generating…" : "Generate"}
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search visuals…" className="pl-9 rounded-full" />
        </div>
        <select value={filterStyle} onChange={(e) => setFilterStyle(e.target.value)} className="rounded-full border border-border bg-card px-3 py-2 text-xs">
          <option value="all">All styles</option>
          {STYLES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <Button variant={showFavs ? "default" : "outline"} size="sm" onClick={() => setShowFavs((v) => !v)} className="rounded-full">
          <Star className={`mr-1.5 h-3.5 w-3.5 ${showFavs ? "fill-current" : ""}`} /> Favorites
        </Button>
      </div>

      {/* Grid */}
      {q.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <div key={i} className="h-64 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
          <div className="mt-3 text-sm text-muted-foreground">{(q.data?.length ?? 0) === 0 ? "No visuals yet — generate one above." : "No visuals match your filters."}</div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v: any) => (
            <VisualCard
              key={v.id}
              v={v}
              onDelete={(id) => delM.mutate(id)}
              onRegenerate={(id) => regenM.mutate(id)}
              onFavorite={(id, favorite) => favM.mutate({ id, favorite })}
            />
          ))}
        </div>
      )}
    </div>
  );
}