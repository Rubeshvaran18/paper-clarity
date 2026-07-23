import { Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Sparkles, Upload, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24">
      <div className="bg-gradient-hero pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 text-center">
        <div className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
          <Sparkles className="h-3 w-3 text-primary" />
          <span>AI research workspace</span>
          <span className="h-3 w-px bg-border" />
          <span className="text-foreground">New: Auto-generated visuals</span>
        </div>

        <h1 className="animate-slide-up mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
          Turn research papers into{" "}
          <span className="text-gradient">visual intelligence</span>
        </h1>

        <p className="animate-slide-up mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          Upload any paper. Papertwin summarizes it, extracts key concepts, generates diagrams,
          builds visual diagrams, and lets you chat with the content — in seconds.
        </p>

        <div className="animate-slide-up mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="rounded-full bg-gradient-primary text-base shadow-elegant hover:opacity-95">
            <Link to="/app">
              <Upload className="mr-2 h-4 w-4" /> Upload paper
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full text-base">
            <Link to="/app/papers">
              See live demo <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">No credit card • Free tier includes 5 papers / month</p>

        {/* Hero illustration */}
        <div className="animate-slide-up relative mx-auto mt-16 max-w-5xl">
          <div className="glass-strong relative rounded-3xl p-2 shadow-elegant">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-3 text-xs text-muted-foreground">papertwin.app/dashboard</span>
              </div>
              <div className="grid grid-cols-12 gap-4 p-6">
                <div className="col-span-12 md:col-span-4 space-y-3">
                  <div className="rounded-xl border border-border bg-card p-4 text-left shadow-card">
                    <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <FileText className="h-3 w-3 text-primary" /> Attention Is All You Need
                    </div>
                    <div className="h-2 w-3/4 rounded-full bg-muted" />
                    <div className="mt-2 h-2 w-1/2 rounded-full bg-muted" />
                    <div className="mt-4 flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">Transformers</span>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">NLP</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-gradient-soft p-4 text-left">
                    <div className="text-xs font-medium">AI Insight</div>
                    <div className="mt-2 h-2 rounded-full bg-foreground/10" />
                    <div className="mt-1.5 h-2 w-2/3 rounded-full bg-foreground/10" />
                    <div className="mt-1.5 h-2 w-5/6 rounded-full bg-foreground/10" />
                  </div>
                </div>

                <div className="col-span-12 md:col-span-8">
                  <div className="relative h-[260px] overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/5 via-card to-card p-6 text-left">
                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Visual explanation</div>
                    <div className="mt-1 text-sm font-medium">Transformer Architecture</div>

                    <div className="mt-6 grid grid-cols-3 gap-3">
                      {["Input", "Encoder", "Output"].map((n, i) => (
                        <div key={n} className="relative">
                          <div className="rounded-lg border border-primary/30 bg-card/80 p-3 text-center text-xs font-medium shadow-card animate-float" style={{ animationDelay: `${i * 0.4}s` }}>
                            {n}
                          </div>
                          {i < 2 && (
                            <div className="absolute right-[-12px] top-1/2 h-px w-3 -translate-y-1/2 bg-primary/40" />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 grid grid-cols-4 gap-2">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="h-8 rounded-md bg-gradient-to-br from-primary/30 to-primary/10" style={{ opacity: 0.4 + (i % 4) * 0.15 }} />
                      ))}
                    </div>

                    <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-medium shadow-card backdrop-blur">
                      <Zap className="h-3 w-3 text-primary" /> Generated in 4.2s
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating chips */}
          <div className="animate-float pointer-events-none absolute -left-4 top-20 hidden rounded-xl glass px-3 py-2 text-xs shadow-card md:flex">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" /> Processed in 4.2s
          </div>
          <div className="animate-float pointer-events-none absolute -right-4 bottom-24 hidden rounded-xl glass px-3 py-2 text-xs shadow-card md:flex" style={{ animationDelay: "1.5s" }}>
            🧠 14 visuals generated
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-2 text-xs uppercase tracking-wider text-muted-foreground">
          <span>Trusted at</span>
          <span className="font-medium text-foreground/70">MIT</span>
          <span className="font-medium text-foreground/70">Stanford</span>
          <span className="font-medium text-foreground/70">DeepMind</span>
          <span className="font-medium text-foreground/70">Cambridge</span>
          <span className="font-medium text-foreground/70">ETH Zürich</span>
        </div>
      </div>
    </section>
  );
}