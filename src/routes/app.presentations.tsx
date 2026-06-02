import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPresentations, deletePresentation } from "@/lib/generation.functions";
import { Button } from "@/components/ui/button";
import { Trash2, Play } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { SlideViewer } from "@/components/app/SlideViewer";

export const Route = createFileRoute("/app/presentations")({ component: PresentationsPage });

function PresentationsPage() {
  const list = useServerFn(listPresentations);
  const del = useServerFn(deletePresentation);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["presentations"], queryFn: () => list() });
  const delM = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["presentations"] }); },
  });
  const [viewing, setViewing] = useState<any>(null);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Presentations</h1>
        <p className="mt-1 text-sm text-muted-foreground">AI-generated slide decks from your papers.</p>
      </div>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No presentations yet — open a paper from <Link to="/app/papers" className="text-primary hover:underline">My Papers</Link> and click Generate slides.
        </div>
      ) : (
        <div className="space-y-5">
          {(q.data ?? []).map((p: any) => (
            <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-semibold">{p.title}</div>
                <div className="flex items-center gap-1">
                  <Button size="sm" onClick={() => setViewing(p)} className="rounded-full bg-gradient-primary"><Play className="mr-2 h-3.5 w-3.5" /> Present</Button>
                  <Button variant="ghost" size="icon" onClick={() => delM.mutate(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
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
        </div>
      )}
      <SlideViewer open={!!viewing} onOpenChange={(v) => !v && setViewing(null)} title={viewing?.title ?? ""} slides={viewing?.slides ?? []} />
    </div>
  );
}