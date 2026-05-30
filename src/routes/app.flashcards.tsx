import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listFlashcards, deleteFlashcard } from "@/lib/generation.functions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/flashcards")({ component: FlashcardsPage });

function FlashcardsPage() {
  const list = useServerFn(listFlashcards);
  const del = useServerFn(deleteFlashcard);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["flashcards", "all"], queryFn: () => list({ data: {} }) });
  const delM = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["flashcards"] }); },
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Flashcards</h1>
        <p className="mt-1 text-sm text-muted-foreground">Study any paper with AI-generated cards.</p>
      </div>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : (q.data?.length ?? 0) === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No flashcards yet — open a paper from <Link to="/app/papers" className="text-primary hover:underline">My Papers</Link> and generate some.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {(q.data ?? []).map((c: any) => (
            <details key={c.id} className="group rounded-2xl border border-border bg-card p-4 shadow-card">
              <summary className="cursor-pointer list-none">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{c.difficulty}</div>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.preventDefault(); delM.mutate(c.id); }}><Trash2 className="h-3 w-3" /></Button>
                </div>
                <div className="mt-1 text-sm font-medium">{c.question}</div>
                <div className="mt-2 text-[11px] text-primary group-open:hidden">Reveal answer →</div>
              </summary>
              <div className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{c.answer}</div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}