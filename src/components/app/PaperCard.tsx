import { Link } from "@tanstack/react-router";
import { Clock, FileText, Star } from "lucide-react";
import type { Paper } from "@/lib/mock-data";

export function PaperCard({ paper }: { paper: Paper }) {
  return (
    <Link
      to="/app/papers/$paperId"
      params={{ paperId: paper.id }}
      className="group relative block overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:shadow-elegant"
    >
      <div className={`absolute inset-x-0 -top-px h-1 bg-gradient-to-r ${paper.color}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${paper.color} text-white shadow-glow`}>
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{paper.journal} · {paper.year}</div>
            <div className="text-xs text-muted-foreground">{paper.pages} pages</div>
          </div>
        </div>
        {paper.status === "processed" && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Ready</span>}
        {paper.status === "processing" && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">Processing</span>}
        {paper.status === "queued" && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Queued</span>}
      </div>

      <h3 className="mt-4 line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary">
        {paper.title}
      </h3>
      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{paper.authors.join(", ")}</p>

      {paper.status === "processing" && (
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-primary transition-all" style={{ width: `${paper.progress}%` }} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {paper.tags.slice(0, 3).map((t) => (
          <span key={t} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">{t}</span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {paper.uploadedAt}</span>
        <span className="flex items-center gap-1"><Star className="h-3 w-3" /> {paper.citations.toLocaleString()}</span>
      </div>
    </Link>
  );
}