import { Layers, GitBranch, Sparkles } from "lucide-react";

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

          {/* Card 2 - citation graph */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/5 via-card to-card p-6 shadow-card transition hover:shadow-elegant">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <GitBranch className="h-3.5 w-3.5 text-primary" /> Citation graph
            </div>
            <div className="relative mt-4 h-44">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-medium text-white shadow-glow">
                This paper
              </div>
              {[
                { l: "Vaswani 2017", x: "10%", y: "10%" },
                { l: "Bahdanau 2015", x: "80%", y: "15%" },
                { l: "LeCun 1998", x: "5%", y: "75%" },
                { l: "Hinton 2012", x: "85%", y: "75%" },
              ].map((n) => (
                <div
                  key={n.l}
                  className="absolute rounded-md border border-primary/30 bg-card px-2 py-1 text-[10px] font-medium shadow-sm animate-float"
                  style={{ left: n.x, top: n.y, animationDelay: `${Math.random()}s` }}
                >
                  {n.l}
                </div>
              ))}
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="50" y1="50" x2="15" y2="15" stroke="currentColor" strokeWidth="0.3" className="text-primary/40" />
                <line x1="50" y1="50" x2="85" y2="20" stroke="currentColor" strokeWidth="0.3" className="text-primary/40" />
                <line x1="50" y1="50" x2="12" y2="78" stroke="currentColor" strokeWidth="0.3" className="text-primary/40" />
                <line x1="50" y1="50" x2="88" y2="78" stroke="currentColor" strokeWidth="0.3" className="text-primary/40" />
              </svg>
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