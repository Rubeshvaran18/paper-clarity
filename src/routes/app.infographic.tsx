import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, Sparkles, RefreshCw, Download, ZoomIn, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useSelectedPaper } from "@/components/app/PaperSelection";
import { getInfographic, generateInfographic } from "@/lib/figures.functions";

export const Route = createFileRoute("/app/infographic")({
  component: InfographicPage,
  head: () => ({
    meta: [
      { title: "Visual Image Generator — Papertwin" },
      { name: "description", content: "Turn your uploaded research paper into a single clean visual infographic summary." },
      { property: "og:title", content: "Visual Image Generator — Papertwin" },
      { property: "og:description", content: "One clean infographic that captures the objective, methodology, findings and conclusion of your paper." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl; a.download = filename; a.click();
}

async function dataUrlToBlob(dataUrl: string, mime: string): Promise<Blob> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = dataUrl;
  await new Promise((res, rej) => { img.onload = () => res(null); img.onerror = rej; });
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image export is not supported by this browser.");
  if (mime === "image/jpeg") { ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(img, 0, 0);
  return await new Promise<Blob>((res, reject) => canvas.toBlob((blob) => blob ? res(blob) : reject(new Error("Image export failed.")), mime, 0.95));
}

async function downloadImageAs(dataUrl: string, fmt: "png" | "jpg" | "pdf", baseName: string) {
  if (fmt === "png") return downloadDataUrl(dataUrl, `${baseName}.png`);
  if (fmt === "jpg") {
    const blob = await dataUrlToBlob(dataUrl, "image/jpeg");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${baseName}.jpg`; a.click();
    URL.revokeObjectURL(url);
    return;
  }
  // PDF
  const { jsPDF } = await import("jspdf");
  const img = new Image();
  img.src = dataUrl;
  await new Promise((res, rej) => { img.onload = () => res(null); img.onerror = rej; });
  const isPortrait = img.naturalHeight >= img.naturalWidth;
  const pdf = new jsPDF({ orientation: isPortrait ? "portrait" : "landscape", unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 24;
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const ratio = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
  const w = img.naturalWidth * ratio;
  const h = img.naturalHeight * ratio;
  pdf.addImage(dataUrl, "PNG", (pageW - w) / 2, (pageH - h) / 2, w, h);
  pdf.save(`${baseName}.pdf`);
}

function InfographicPage() {
  const qc = useQueryClient();
  const getFn = useServerFn(getInfographic);
  const genFn = useServerFn(generateInfographic);

  const { paper, isLoading: papersLoading } = useSelectedPaper();
  const paperId = paper?.id;

  const infoQ = useQuery({
    queryKey: ["infographic", paperId ?? "none"],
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
    onSuccess: (row) => {
      qc.setQueryData(["infographic", paperId], row);
      toast.success("Infographic ready");
    },
    onError: (e: any) => toast.error(e?.message ?? "Generation failed"),
  });

  const [zoomOpen, setZoomOpen] = useState(false);
  const [confirmRegeneration, setConfirmRegeneration] = useState(false);
  const info: any = infoQ.data;
  const dataUrl: string | undefined = info?.content?.dataUrl;
  const busy = genM.isPending || (!!paperId && !info && infoQ.isFetched === false) || infoQ.isLoading;
  const baseName = (info?.title ?? "infographic").replace(/[^\w-]+/g, "_").slice(0, 60) || "infographic";

  const noPaper = !papersLoading && !paperId;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visual Image Generator</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {paper ? (
              <>One clean visual summary of <span className="font-medium text-foreground">{paper.title}</span>.</>
            ) : "A one-page infographic summary of your uploaded paper."}
          </p>
        </div>
        {paperId && dataUrl && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="rounded-full" disabled={genM.isPending} onClick={() => setConfirmRegeneration(true)}>
              {genM.isPending ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-2 h-3.5 w-3.5" />}
              Regenerate
            </Button>
          </div>
        )}
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>.
        </div>
      )}

      {infoQ.isError && <div role="alert" className="text-sm text-destructive">
        Couldn't load your saved image.
        <Button variant="outline" size="sm" className="ml-3" onClick={() => void infoQ.refetch()}>Retry</Button>
      </div>}

      {paperId && busy && !dataUrl && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          {genM.isPending ? "Building a clean one-page infographic from your paper…" : "Loading your saved infographic…"}
        </div>
      )}

      {paperId && genM.isError && !dataUrl && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <div className="font-medium">Couldn't generate the infographic</div>
          <div className="mt-1 text-muted-foreground">{(genM.error as any)?.message ?? "Please try again."}</div>
          <Button size="sm" variant="outline" className="mt-3 rounded-full" disabled={genM.isPending || infoQ.isError} onClick={() => genM.mutate(false)}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Try again
          </Button>
        </div>
      )}

      {dataUrl ? (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Infographic</div>
              <div className="truncate text-sm font-medium">{info.title}</div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => setZoomOpen(true)}><ZoomIn className="mr-1.5 h-3.5 w-3.5" /> Zoom</Button>
              <Button size="sm" variant="outline" onClick={() => downloadImageAs(dataUrl, "png", baseName)}><Download className="mr-1.5 h-3.5 w-3.5" /> PNG</Button>
              <Button size="sm" variant="outline" onClick={() => downloadImageAs(dataUrl, "jpg", baseName)}><Download className="mr-1.5 h-3.5 w-3.5" /> JPG</Button>
              <Button size="sm" variant="outline" onClick={() => downloadImageAs(dataUrl, "pdf", baseName)}><Download className="mr-1.5 h-3.5 w-3.5" /> PDF</Button>
            </div>
          </div>
          <button className="block w-full overflow-hidden rounded-xl bg-background p-3" onClick={() => setZoomOpen(true)}>
            <img src={dataUrl} alt={info.title} className="mx-auto max-h-[75vh] w-auto max-w-full rounded-lg" />
          </button>
        </div>
      ) : (!busy && paperId && !genM.isError && !infoQ.isError && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
          <div className="mt-3 text-sm text-muted-foreground">No infographic yet.</div>
          <Button size="sm" className="mt-4 rounded-full bg-gradient-primary" disabled={genM.isPending} onClick={() => genM.mutate(false)}>
            <Sparkles className="mr-2 h-3.5 w-3.5" /> Generate infographic
          </Button>
        </div>
      ))}

      <AlertDialog open={confirmRegeneration} onOpenChange={setConfirmRegeneration}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Generate a new image?</AlertDialogTitle>
            <AlertDialogDescription>This makes another paid Gemini request and replaces your saved image after the new one is ready.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep saved image</AlertDialogCancel>
            <AlertDialogAction onClick={() => genM.mutate(true)}>Generate new image</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-6xl">
          <DialogTitle className="sr-only">Infographic preview</DialogTitle>
          {dataUrl && <img src={dataUrl} alt={info?.title ?? "Infographic"} className="mx-auto max-h-[85vh] w-auto max-w-full rounded-lg" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}