import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, RefreshCw, Download, Workflow } from "lucide-react";
import { toast } from "sonner";
import { useSelectedPaper } from "@/components/app/PaperSelection";
import { Mermaid } from "@/components/app/Mermaid";
import { getFlowcharts, generateFlowcharts } from "@/lib/flowcharts.functions";

export const Route = createFileRoute("/app/flowcharts")({
  component: FlowchartsPage,
  head: () => ({
    meta: [
      { title: "Flowcharts — Papertwin" },
      { name: "description", content: "Turn your uploaded research paper into simple, easy-to-follow flowcharts." },
      { property: "og:title", content: "Flowcharts — Papertwin" },
      { property: "og:description", content: "Simple flowcharts of your paper's overview, methodology and findings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type FlowchartRow = { id: string; title: string; content: { mermaid: string } };

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/** Serializes the rendered chart with explicit pixel dimensions so it exports at full size. */
function chartSvg(hostId: string): { source: string; width: number; height: number } | null {
  const svg = document.getElementById(hostId)?.querySelector("svg");
  if (!svg) return null;
  const box = svg.viewBox.baseVal;
  const width = Math.ceil(box?.width || svg.getBoundingClientRect().width);
  const height = Math.ceil(box?.height || svg.getBoundingClientRect().height);
  if (!width || !height) return null;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.style.maxWidth = "";
  return { source: new XMLSerializer().serializeToString(clone), width, height };
}

async function downloadChart(hostId: string, fmt: "png" | "svg", baseName: string) {
  const chart = chartSvg(hostId);
  if (!chart) throw new Error("The flowchart isn't ready yet.");
  const svgBlob = new Blob([chart.source], { type: "image/svg+xml;charset=utf-8" });
  if (fmt === "svg") return saveBlob(svgBlob, `${baseName}.svg`);
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = () => res(null); img.onerror = () => rej(new Error("Image export failed.")); img.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = chart.width * 2; canvas.height = chart.height * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image export is not supported by this browser.");
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Image export failed."))), "image/png"));
    saveBlob(png, `${baseName}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function FlowchartsPage() {
  const qc = useQueryClient();
  const getFn = useServerFn(getFlowcharts);
  const genFn = useServerFn(generateFlowcharts);

  const { paper, isLoading: papersLoading } = useSelectedPaper();
  const paperId = paper?.id;

  const chartsQ = useQuery({
    queryKey: ["flowcharts", paperId ?? "none"],
    queryFn: () => {
      if (!paperId) throw new Error("Select a paper first");
      return getFn({ data: { paperId } });
    },
    enabled: !!paperId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const genM = useMutation({
    retry: false,
    mutationFn: (force: boolean) => {
      if (!paperId) throw new Error("Select a paper first");
      return genFn({ data: { paperId, force } });
    },
    onSuccess: (rows) => {
      qc.setQueryData(["flowcharts", paperId], rows);
      void qc.invalidateQueries({ queryKey: ["visuals"] });
      toast.success("Flowcharts ready");
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Generation failed"),
  });

  const charts = (chartsQ.data ?? []) as FlowchartRow[];
  const hasCharts = charts.length > 0;
  const noPaper = !papersLoading && !paperId;
  const fileBase = (title: string) => `${paper?.title ?? "paper"} - ${title}`.replace(/[^\w-]+/g, "_").slice(0, 80);
  const download = (id: string, fmt: "png" | "svg", title: string) =>
    downloadChart(`flow-${id}`, fmt, fileBase(title)).catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Download failed"));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Flowcharts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {paper ? (
              <>Simple step-by-step flowcharts of <span className="font-medium text-foreground">{paper.title}</span>.</>
            ) : "Simple step-by-step flowcharts of your uploaded paper."}
          </p>
        </div>
        {paperId && hasCharts && (
          <Button size="sm" variant="outline" className="rounded-full" disabled={genM.isPending} onClick={() => genM.mutate(true)}>
            {genM.isPending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-2 h-3.5 w-3.5" />}
            Regenerate
          </Button>
        )}
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>.
        </div>
      )}

      {chartsQ.isError && (
        <div role="alert" className="text-sm text-destructive">
          Couldn't load your saved flowcharts.
          <Button variant="outline" size="sm" className="ml-3" onClick={() => void chartsQ.refetch()}>Retry</Button>
        </div>
      )}

      {paperId && (chartsQ.isLoading || genM.isPending) && !hasCharts && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          {genM.isPending ? "Turning your paper into simple flowcharts…" : "Loading your saved flowcharts…"}
        </div>
      )}

      {paperId && genM.isError && !genM.isPending && (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <div className="font-medium">Couldn't create the flowcharts</div>
          <div className="mt-1 text-muted-foreground">{genM.error instanceof Error ? genM.error.message : "Please try again."}</div>
          <Button size="sm" variant="outline" className="mt-3 rounded-full" onClick={() => genM.mutate(hasCharts)}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Try again
          </Button>
        </div>
      )}

      {hasCharts ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {charts.map((c) => (
            <section key={c.id} aria-label={c.title} className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Flowchart</div>
                  <h2 className="text-sm font-medium">{c.title}</h2>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => download(c.id, "png", c.title)}><Download className="mr-1.5 h-3.5 w-3.5" /> PNG</Button>
                  <Button size="sm" variant="outline" onClick={() => download(c.id, "svg", c.title)}><Download className="mr-1.5 h-3.5 w-3.5" /> SVG</Button>
                </div>
              </div>
              <div id={`flow-${c.id}`} className="flex-1 rounded-xl bg-white p-3">
                <Mermaid chart={c.content.mermaid} id={c.id} />
              </div>
            </section>
          ))}
        </div>
      ) : (paperId && chartsQ.isSuccess && !genM.isPending && !genM.isError && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
          <Workflow className="mx-auto h-8 w-8 text-muted-foreground" />
          <div className="mt-3 text-sm text-muted-foreground">No flowcharts yet for this paper.</div>
          <Button size="sm" className="mt-4 rounded-full bg-gradient-primary" onClick={() => genM.mutate(false)}>
            <Sparkles className="mr-2 h-3.5 w-3.5" /> Generate flowcharts
          </Button>
        </div>
      ))}
    </div>
  );
}
