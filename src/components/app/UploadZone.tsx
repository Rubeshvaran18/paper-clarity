import { useState, type DragEvent } from "react";
import { Upload, FileText, Sparkles, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function UploadZone() {
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFiles = (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    setFileName(file.name);
    setUploading(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setUploading(false);
          toast.success("Paper processed", { description: `${file.name} is ready to explore.` });
          return 100;
        }
        return Math.min(100, p + Math.random() * 18);
      });
    }, 250);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-8 transition-all ${
        drag ? "border-primary bg-primary/5 shadow-glow" : "border-border bg-card/60"
      }`}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="flex flex-col items-center text-center">
        <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-primary text-white shadow-glow ${uploading ? "animate-pulse-glow" : ""}`}>
          {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
        </div>
        <h3 className="mt-4 text-base font-semibold">Drop your research paper here</h3>
        <p className="mt-1 text-sm text-muted-foreground">PDF or DOCX up to 50MB — or paste an arXiv URL</p>

        {!uploading && !fileName && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <label>
              <input type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => e.target.files && handleFiles(e.target.files)} />
              <Button asChild className="rounded-full bg-gradient-primary shadow-elegant hover:opacity-95">
                <span><Upload className="mr-2 h-4 w-4" /> Choose file</span>
              </Button>
            </label>
            <Button variant="outline" className="rounded-full" onClick={() => toast.info("arXiv URL input opened")}>
              <Sparkles className="mr-2 h-4 w-4 text-primary" /> From arXiv URL
            </Button>
          </div>
        )}

        {fileName && (
          <div className="mt-6 w-full max-w-md rounded-xl border border-border bg-card p-3 text-left shadow-card">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{fileName}</div>
                <div className="text-xs text-muted-foreground">{uploading ? "Analyzing…" : "Ready"} • {Math.round(progress)}%</div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setFileName(null); setProgress(0); setUploading(false); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gradient-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}