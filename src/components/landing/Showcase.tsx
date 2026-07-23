import { Layers, Presentation, Sparkles } from "lucide-react";

export function Showcase() {
  return (
    <section id="showcase" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            See your papers come to life
          </h2>
          <p className="mt-3 text-muted-foreground">
            Real outputs from real papers — interactive, exportable and ready to share.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {/* Card 1 */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition hover:shadow-elegant">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Summary
            </div>
            <h3 className="mt-3 text-base font-semibold">Attention Is All You Need</h3>
            <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">
              The Transformer replaces recurrence with self-attention, enabling massive parallelization and
              superior translation quality in a fraction of the training time.
            </p>
            <div className="mt-4 space-y-2">
              {["Self-attention replaces RNNs", "Multi-head captures rich context", "4× faster training"].map((t) => (
                <div key={t} className="flex items-start gap-2 text-xs">
                  <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2 - presentation preview */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/5 via-card to-card p-6 shadow-card transition hover:shadow-elegant">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Presentation className="h-3.5 w-3.5 text-primary" /> Auto slides
            </div>
            <div className="relative mt-4 space-y-2">
              <div className="rounded-lg border border-primary/30 bg-gradient-to-br from-primary/10 to-transparent p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Slide 1</div>
                <div className="mt-1 text-xs font-semibold">Attention Is All You Need</div>
                <div className="mt-1 text-[10px] text-muted-foreground">Vaswani et al., 2017</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Slide 2 · Methodology</div>
                <div className="mt-1.5 space-y-1">
                  <div className="h-1.5 w-4/5 rounded-full bg-muted" />
                  <div className="h-1.5 w-3/5 rounded-full bg-muted" />
                  <div className="h-1.5 w-2/3 rounded-full bg-muted" />
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Slide 3 · Results</div>
                <div className="mt-1.5 flex items-end gap-1">
                  {[40, 65, 80, 55, 90].map((h, i) => (
                    <div key={i} className="w-2 rounded-t bg-gradient-primary" style={{ height: `${h * 0.35}px` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 - architecture */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition hover:shadow-elegant">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Layers className="h-3.5 w-3.5 text-primary" /> Architecture
            </div>
            <div className="mt-4 space-y-2">
              {["Input embedding", "Multi-head attention", "Add & Norm", "Feed Forward", "Output"].map((s, i) => (
                <div
                  key={s}
                  className="flex items-center justify-between rounded-lg border border-border bg-gradient-to-r from-primary/5 to-transparent px-3 py-2 text-xs font-medium"
                  style={{ marginLeft: `${i * 4}px`, marginRight: `${i * 4}px` }}
                >
                  <span>{s}</span>
                  <span className="text-primary">→</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}