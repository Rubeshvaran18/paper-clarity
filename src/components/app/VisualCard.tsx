import { Button } from "@/components/ui/button";
import { Download, Trash2, RefreshCw, Star } from "lucide-react";
import { Mermaid } from "./Mermaid";

export type VisualRow = {
  id: string;
  type: string;
  title: string;
  content: any;
  paper_id?: string | null;
  created_at?: string;
};

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl; a.download = filename; a.click();
}

function svgFromNode(host: HTMLElement | null): string | null {
  const svg = host?.querySelector("svg");
  if (!svg) return null;
  const clone = svg.cloneNode(true) as SVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(clone);
}

export function VisualCard({
  v, onDelete, onRegenerate, onFavorite,
}: {
  v: VisualRow;
  onDelete?: (id: string) => void;
  onRegenerate?: (id: string) => void;
  onFavorite?: (id: string, fav: boolean) => void;
}) {
  const isImage = v.content?.kind === "image" && !!v.content?.dataUrl;
  const isFav = !!v.content?.favorite;
  const dl = (fmt: "png" | "svg") => {
    if (isImage) {
      downloadDataUrl(v.content.dataUrl, `${v.title || "visual"}.png`);
      return;
    }
    const host = document.getElementById(`vc-${v.id}`);
    const svgStr = svgFromNode(host);
    if (!svgStr) return;
    if (fmt === "svg") {
      const blob = new Blob([svgStr], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `${v.title}.svg`; a.click(); URL.revokeObjectURL(url);
      return;
    }
    const img = new Image();
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 2; canvas.height = img.height * 2;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const durl = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = durl; a.download = `${v.title}.png`; a.click(); URL.revokeObjectURL(durl);
      });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="group relative rounded-2xl border border-border bg-card p-4 shadow-card hover:shadow-elegant transition">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{v.type}{v.content?.style ? ` · ${v.content.style}` : ""}</div>
          <div className="truncate text-sm font-medium">{v.title}</div>
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
          {onFavorite && (
            <Button variant="ghost" size="icon" onClick={() => onFavorite(v.id, !isFav)} title={isFav ? "Unfavorite" : "Favorite"}>
              <Star className={`h-3.5 w-3.5 ${isFav ? "fill-yellow-400 text-yellow-500" : ""}`} />
            </Button>
          )}
          {onRegenerate && isImage && (
            <Button variant="ghost" size="icon" onClick={() => onRegenerate(v.id)} title="Regenerate"><RefreshCw className="h-3.5 w-3.5" /></Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => dl("png")} title="Download PNG"><Download className="h-3.5 w-3.5" /></Button>
          {!isImage && (
            <Button variant="ghost" size="icon" onClick={() => dl("svg")} title="Download SVG" className="text-[10px]">SVG</Button>
          )}
          {onDelete && <Button variant="ghost" size="icon" onClick={() => onDelete(v.id)}><Trash2 className="h-3.5 w-3.5" /></Button>}
        </div>
      </div>
      <div id={`vc-${v.id}`} className="rounded-xl bg-background p-3 overflow-hidden">
        {isImage ? (
          <img src={v.content.dataUrl} alt={v.title} className="w-full rounded-lg" loading="lazy" />
        ) : (
          <Mermaid chart={v.content?.mermaid ?? ""} id={v.id} />
        )}
      </div>
      {isFav && <div className="absolute left-3 top-3 rounded-full bg-yellow-400/90 p-1 shadow"><Star className="h-3 w-3 fill-white text-white" /></div>}
    </div>
  );
}