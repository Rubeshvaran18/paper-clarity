import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export function CtaFooter() {
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-primary p-10 text-center shadow-elegant">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Read smarter. Understand faster.
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/80">
            Join thousands of researchers using Papertwin to turn complex papers into clear, visual understanding.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="rounded-full bg-white text-primary hover:bg-white/90">
              <Link to="/app">
                <Sparkles className="mr-2 h-4 w-4" /> Start free
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="rounded-full text-white hover:bg-white/10">
              <Link to="/app/papers">
                See demo <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-16 max-w-6xl px-4 pb-12 text-sm text-muted-foreground">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="grid h-6 w-6 place-items-center rounded-md bg-gradient-primary">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
            <span className="font-medium text-foreground">Papertwin</span>
            <span>© 2026</span>
          </div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Twitter</a>
            <a href="#" className="hover:text-foreground">GitHub</a>
          </div>
        </div>
      </footer>
    </section>
  );
}