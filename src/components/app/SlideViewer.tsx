import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Download } from "lucide-react";

export type Slide = { title: string; bullets: string[]; notes?: string };

export function SlideViewer({
  open, onOpenChange, title, slides,
}: { open: boolean; onOpenChange: (v: boolean) => void; title: string; slides: Slide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (open) setI(0); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") setI((x) => Math.min(slides.length - 1, x + 1));
      else if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
      else if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, slides.length, onOpenChange]);

  const exportMd = () => {
    const md = `# ${title}\n\n` + slides.map((s, k) =>
      `## Slide ${k + 1}: ${s.title}\n\n${(s.bullets || []).map((b) => `- ${b}`).join("\n")}${s.notes ? `\n\n_Notes: ${s.notes}_` : ""}`
    ).join("\n\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${title}.md`; a.click(); URL.revokeObjectURL(url);
  };

  if (!slides.length) return null;
  const s = slides[i];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none">
        <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/70 p-1 shadow-elegant">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-card">
            <button onClick={() => onOpenChange(false)} className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            <div className="absolute left-4 top-3 z-10 rounded-full bg-background/80 px-2.5 py-0.5 text-[10px] text-muted-foreground">{i + 1} / {slides.length}</div>
            <div className="flex h-full flex-col justify-center p-8 md:p-14">
              {i === 0 ? (
                <>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-primary">Presentation</div>
                  <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">{s.title}</h2>
                  <p className="mt-4 text-sm text-muted-foreground md:text-base">{title}</p>
                </>
              ) : (
                <>
                  <h3 className="text-2xl font-semibold leading-tight md:text-4xl">{s.title}</h3>
                  <ul className="mt-6 space-y-3 md:mt-8">
                    {(s.bullets ?? []).map((b, k) => (
                      <li key={k} className="flex items-start gap-3 text-sm leading-relaxed md:text-lg">
                        <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={exportMd} className="rounded-full"><Download className="mr-2 h-3.5 w-3.5" /> Export</Button>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="icon" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="rounded-full"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="secondary" size="icon" onClick={() => setI((x) => Math.min(slides.length - 1, x + 1))} disabled={i === slides.length - 1} className="rounded-full"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}