import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { listVisuals, regenerateVisualImage, deleteVisual, autoGenerateVisualsForPaper } from "@/lib/generation.functions";
import { getLatestPaper } from "@/lib/papers.functions";
import { VisualCard } from "@/components/app/VisualCard";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, ImageIcon, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/visuals")({ component: VisualsPage });

function VisualsPage() {
  const list = useServerFn(listVisuals);
  const regen = useServerFn(regenerateVisualImage);
  const del = useServerFn(deleteVisual);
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

  const regenM = useMutation({
    mutationFn: (id: string) => regen({ data: { id } }),
    onSuccess: () => { toast.success("Regenerated"); qc.invalidateQueries({ queryKey: ["visuals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });
  const delM = useMutation({ mutationFn: (id: string) => del({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["visuals"] }) });
  const autoM = useMutation({
    mutationFn: () => auto({ data: { paperId: paperId!, style: "realistic" } }),
    onSuccess: (r: any) => { toast.success(`Generated ${r?.count ?? 0} visuals from your paper`); qc.invalidateQueries({ queryKey: ["visuals"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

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

  const noPaper = !latestQ.isLoading && !paperId;
  const autoBusy = autoM.isPending;
  const visuals = q.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visual Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {latestQ.data ? (
              <>Auto-generated from your latest paper · <span className="font-medium text-foreground">{latestQ.data.title}</span></>
            ) : "AI-generated scientific illustrations from your uploaded paper."}
          </p>
        </div>
        {paperId && (
          <Button size="sm" className="rounded-full bg-gradient-primary" disabled={autoBusy} onClick={() => autoM.mutate()}>
            {autoBusy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : (visuals.length === 0 ? <Sparkles className="mr-2 h-3.5 w-3.5" /> : <RefreshCw className="mr-2 h-3.5 w-3.5" />)}
            {autoBusy ? "Generating…" : visuals.length === 0 ? "Generate Visual Library" : "Regenerate"}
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

      {q.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <div key={i} className="h-64 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : visuals.length === 0 ? (
        !noPaper && !autoBusy && (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
            <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
            <div className="mt-3 text-sm text-muted-foreground">No visuals yet — click Generate Visual Library above.</div>
          </div>
        )
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visuals.map((v: any) => (
            <VisualCard
              key={v.id}
              v={v}
              onDelete={(id) => delM.mutate(id)}
              onRegenerate={(id) => regenM.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}