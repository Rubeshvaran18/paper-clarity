import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Download, StickyNote, Palette, Maximize2 } from "lucide-react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export type Slide = { title: string; bullets: string[]; notes?: string };

type Theme = {
  id: string; name: string;
  bg: string; // tailwind classes for slide background
  frame: string; // outer gradient
  title: string; // title color class
  accent: string; // dot color class
  pptx: { bg: string; title: string; body: string; accent: string };
};

const THEMES: Theme[] = [
  { id: "azure", name: "Azure",
    frame: "bg-gradient-to-br from-primary to-primary/70",
    bg: "bg-card",
    title: "text-foreground", accent: "bg-primary",
    pptx: { bg: "FFFFFF", title: "0F172A", body: "334155", accent: "2563EB" } },
  { id: "midnight", name: "Midnight",
    frame: "bg-gradient-to-br from-slate-900 to-slate-700",
    bg: "bg-slate-950 text-slate-100",
    title: "text-white", accent: "bg-sky-400",
    pptx: { bg: "0B1220", title: "F8FAFC", body: "CBD5E1", accent: "38BDF8" } },
  { id: "sunrise", name: "Sunrise",
    frame: "bg-gradient-to-br from-orange-400 via-pink-400 to-rose-500",
    bg: "bg-white",
    title: "text-rose-600", accent: "bg-rose-500",
    pptx: { bg: "FFFFFF", title: "E11D48", body: "334155", accent: "F97316" } },
  { id: "forest", name: "Forest",
    frame: "bg-gradient-to-br from-emerald-500 to-teal-700",
    bg: "bg-emerald-50",
    title: "text-emerald-900", accent: "bg-emerald-600",
    pptx: { bg: "ECFDF5", title: "064E3B", body: "1F2937", accent: "059669" } },
  { id: "minimal", name: "Minimal",
    frame: "bg-gradient-to-br from-neutral-200 to-neutral-400",
    bg: "bg-white",
    title: "text-neutral-900", accent: "bg-neutral-900",
    pptx: { bg: "FFFFFF", title: "111827", body: "374151", accent: "111827" } },
];

export function SlideViewer({
  open, onOpenChange, title, slides,
}: { open: boolean; onOpenChange: (v: boolean) => void; title: string; slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [showNotes, setShowNotes] = useState(false);
  useEffect(() => { if (open) setI(0); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") setI((x) => Math.min(slides.length - 1, x + 1));
      else if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
      else if (e.key === "Escape") onOpenChange(false);
      else if (e.key === "n" || e.key === "N") setShowNotes((v) => !v);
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

  const exportPptx = async () => {
    const mod = await import("pptxgenjs");
    const PptxGenJS = (mod as any).default ?? mod;
    const pptx = new PptxGenJS();
    pptx.layout = "LAYOUT_WIDE";
    pptx.title = title;
    slides.forEach((s, idx) => {
      const slide = pptx.addSlide();
      slide.background = { color: theme.pptx.bg };
      if (idx === 0) {
        slide.addText(s.title, { x: 0.6, y: 2.4, w: 12, h: 1.6, fontSize: 44, bold: true, color: theme.pptx.title, fontFace: "Calibri" });
        slide.addText(title, { x: 0.6, y: 4.2, w: 12, h: 0.8, fontSize: 20, color: theme.pptx.body });
        slide.addShape("rect", { x: 0.6, y: 2.2, w: 1.2, h: 0.08, fill: { color: theme.pptx.accent }, line: { color: theme.pptx.accent } });
      } else {
        slide.addShape("rect", { x: 0.6, y: 0.55, w: 0.8, h: 0.08, fill: { color: theme.pptx.accent }, line: { color: theme.pptx.accent } });
        slide.addText(s.title, { x: 0.6, y: 0.7, w: 12, h: 1, fontSize: 32, bold: true, color: theme.pptx.title });
        const bullets = (s.bullets ?? []).map((b) => ({ text: b, options: { bullet: { code: "25CF" } } }));
        slide.addText(bullets as any, { x: 0.6, y: 1.9, w: 12, h: 4.8, fontSize: 18, color: theme.pptx.body, paraSpaceAfter: 8 });
      }
      if (s.notes) slide.addNotes(s.notes);
      slide.addText(`${idx + 1} / ${slides.length}`, { x: 12, y: 6.9, w: 1, h: 0.3, fontSize: 10, color: theme.pptx.body, align: "right" });
    });
    await pptx.writeFile({ fileName: `${title}.pptx` });
  };

  const exportPdf = () => window.print();

  const fullscreen = () => {
    const el = document.getElementById("slide-stage");
    if (el?.requestFullscreen) el.requestFullscreen();
  };

  if (!slides.length) return null;
  const s = slides[i];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none">
        <div id="slide-stage" className={`rounded-2xl ${theme.frame} p-1 shadow-elegant`}>
          <div className={`relative aspect-[16/9] w-full overflow-hidden rounded-xl ${theme.bg}`}>
            <button onClick={() => onOpenChange(false)} className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            <div className="absolute left-4 top-3 z-10 rounded-full bg-background/80 px-2.5 py-0.5 text-[10px] text-muted-foreground">{i + 1} / {slides.length}</div>
            <div key={i} className="flex h-full flex-col justify-center p-8 md:p-14 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {i === 0 ? (
                <>
                  <div className={`text-[11px] uppercase tracking-[0.2em] ${theme.title} opacity-70`}>Presentation</div>
                  <div className={`mt-2 h-1 w-16 rounded-full ${theme.accent}`} />
                  <h2 className={`mt-4 text-3xl font-semibold leading-tight md:text-5xl ${theme.title}`}>{s.title}</h2>
                  <p className="mt-4 text-sm opacity-70 md:text-base">{title}</p>
                </>
              ) : (
                <>
                  <div className={`h-1 w-10 rounded-full ${theme.accent}`} />
                  <h3 className={`mt-3 text-2xl font-semibold leading-tight md:text-4xl ${theme.title}`}>{s.title}</h3>
                  <ul className="mt-6 space-y-3 md:mt-8">
                    {(s.bullets ?? []).map((b, k) => (
                      <li key={k} className="flex items-start gap-3 text-sm leading-relaxed md:text-lg">
                        <span className={`mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full ${theme.accent}`} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
        {showNotes && s.notes && (
          <div className="mt-3 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
            <div className="mb-1 text-[10px] uppercase tracking-wider">Speaker notes</div>
            {s.notes}
          </div>
        )}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="rounded-full"><Download className="mr-2 h-3.5 w-3.5" /> Export</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Export as</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={exportPptx}>PowerPoint (.pptx)</DropdownMenuItem>
                <DropdownMenuItem onClick={exportPdf}>PDF (Print)</DropdownMenuItem>
                <DropdownMenuItem onClick={exportMd}>Markdown (Google Slides friendly)</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="rounded-full"><Palette className="mr-2 h-3.5 w-3.5" /> {theme.name}</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Theme</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {THEMES.map((t) => (
                  <DropdownMenuItem key={t.id} onClick={() => setTheme(t)}>{t.name}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="secondary" size="sm" onClick={() => setShowNotes((v) => !v)} className="rounded-full"><StickyNote className="mr-2 h-3.5 w-3.5" /> Notes</Button>
            <Button variant="secondary" size="sm" onClick={fullscreen} className="rounded-full"><Maximize2 className="mr-2 h-3.5 w-3.5" /> Present</Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="icon" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="rounded-full"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="secondary" size="icon" onClick={() => setI((x) => Math.min(slides.length - 1, x + 1))} disabled={i === slides.length - 1} className="rounded-full"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}