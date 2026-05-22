import { Sparkles } from "lucide-react";
export function ComingSoon({ title, desc, icon: Icon = Sparkles }: { title: string; desc: string; icon?: any }) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-12 text-center shadow-card">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-primary text-white shadow-glow animate-pulse-glow">
          <Icon className="h-6 w-6" />
        </div>
        <h1 className="relative mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="relative mx-auto mt-2 max-w-md text-sm text-muted-foreground">{desc}</p>
        <div className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Coming in your next session
        </div>
      </div>
    </div>
  );
}