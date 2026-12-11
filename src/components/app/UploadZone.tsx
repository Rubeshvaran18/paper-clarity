import { useState, type DragEvent } from "react";
import { Upload, FileText, Sparkles, Loader2, X, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { processUploadedPaper, processArxivPaper } from "@/lib/papers.functions";
import { validatePaperFile, arxivPdfUrl } from "@/lib/upload-validation";

export function UploadZone() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const processUpload = useServerFn(processUploadedPaper);
  const processArxiv = useServerFn(processArxivPaper);
  const [drag, setDrag] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [arxivUrl, setArxivUrl] = useState("");
  const [showArxiv, setShowArxiv] = useState(false);

  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (!user) throw new Error("Sign in first");
      validatePaperFile(file);
      const ext = file.name.split(".").pop() || "pdf";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("papers").upload(path, file, { contentType: file.type || "application/pdf" });
      if (upErr) throw new Error(upErr.message);
      return processUpload({ data: { filePath: path, fileName: file.name } });
    },
    onSuccess: (res: any) => {
      toast.success("Paper processed", { description: "Opening now…" });
      qc.invalidateQueries({ queryKey: ["papers"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      setFileName(null);
      if (res?.id) navigate({ to: "/app/papers/$paperId", params: { paperId: res.id } });
    },
    onError: (e: Error) => {
      setFileName(null);
      void qc.invalidateQueries({ queryKey: ["papers"] });
      toast.error("Upload failed", { description: e.message });
    },
  });

  const arxiv = useMutation({
    mutationFn: async (url: string) => {
      arxivPdfUrl(url);
      return processArxiv({ data: { url } });
    },
    onSuccess: (res: any) => {
      toast.success("arXiv paper processed");
      qc.invalidateQueries({ queryKey: ["papers"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      setArxivUrl(""); setShowArxiv(false);
      if (res?.id) navigate({ to: "/app/papers/$paperId", params: { paperId: res.id } });
    },
    onError: (e: any) => toast.error("arXiv import failed", { description: e?.message }),
  });

  const handleFiles = (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    if (upload.isPending || arxiv.isPending) return;
    try { validatePaperFile(file); } catch (error) {
      toast.error("Upload failed", { description: error instanceof Error ? error.message : "Choose a PDF or DOCX file." });
      return;
    }
    setFileName(file.name);
    upload.mutate(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
  };

  const uploading = upload.isPending || arxiv.isPending;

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

        {!uploading && !fileName && !showArxiv && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <label>
              <input type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => { if (e.target.files) handleFiles(e.target.files); e.target.value = ""; }} />
              <Button asChild className="rounded-full bg-gradient-primary shadow-elegant hover:opacity-95">
                <span><Upload className="mr-2 h-4 w-4" /> Choose paper</span>
              </Button>
            </label>
            <Button variant="outline" className="rounded-full" onClick={() => setShowArxiv(true)}>
              <Sparkles className="mr-2 h-4 w-4 text-primary" /> From arXiv URL
            </Button>
          </div>
        )}

        {showArxiv && !uploading && (
          <form
            onSubmit={(e) => { e.preventDefault(); if (arxivUrl.trim()) arxiv.mutate(arxivUrl.trim()); }}
            className="mt-5 flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input autoFocus value={arxivUrl} onChange={(e) => setArxivUrl(e.target.value)} placeholder="https://arxiv.org/abs/1706.03762" className="h-10 rounded-full pl-9" />
            </div>
            <Button type="submit" className="rounded-full bg-gradient-primary">Import</Button>
            <Button type="button" variant="ghost" onClick={() => { setShowArxiv(false); setArxivUrl(""); }}>Cancel</Button>
          </form>
        )}

        {(fileName || uploading) && (
          <div className="mt-6 w-full max-w-md rounded-xl border border-border bg-card p-3 text-left shadow-card">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{fileName ?? "Processing…"}</div>
                <div className="text-xs text-muted-foreground">{uploading ? "AI is reading and summarizing your paper…" : "Ready"}</div>
              </div>
              {!uploading && (
                <Button variant="ghost" size="icon" onClick={() => setFileName(null)}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {uploading && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-primary" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}