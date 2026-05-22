import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Free",
    price: "$0",
    sub: "Forever",
    desc: "Perfect for students starting out.",
    features: ["5 papers / month", "Basic AI summaries", "3 visual types", "Community support"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    sub: "per month",
    desc: "For researchers and grad students.",
    features: ["Unlimited papers", "All visual types", "AI chat (GPT-4 class)", "Mind maps & flashcards", "PPT export", "Priority processing"],
    cta: "Go Pro",
    highlight: true,
  },
  {
    name: "Team",
    price: "$49",
    sub: "per seat / mo",
    desc: "For labs and research groups.",
    features: ["Everything in Pro", "Shared libraries", "Collaborative annotations", "Admin controls", "Citation graphs", "Dedicated support"],
    cta: "Contact sales",
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Simple, fair pricing</h2>
          <p className="mt-3 text-muted-foreground">Start free. Upgrade when you outgrow it.</p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`relative overflow-hidden rounded-2xl border p-6 transition ${
                t.highlight
                  ? "border-primary/40 bg-gradient-to-b from-primary/5 to-card shadow-elegant"
                  : "border-border bg-card shadow-card hover:shadow-elegant"
              }`}
            >
              {t.highlight && (
                <div className="absolute right-4 top-4 rounded-full bg-gradient-primary px-2.5 py-0.5 text-[10px] font-medium text-white">
                  Most popular
                </div>
              )}
              <div className="text-sm font-medium">{t.name}</div>
              <div className="mt-3 flex items-end gap-1">
                <span className="text-4xl font-semibold tracking-tight">{t.price}</span>
                <span className="pb-1 text-sm text-muted-foreground">{t.sub}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>

              <Button
                asChild
                className={`mt-5 w-full rounded-full ${t.highlight ? "bg-gradient-primary shadow-elegant" : ""}`}
                variant={t.highlight ? "default" : "outline"}
              >
                <Link to="/app">{t.cta}</Link>
              </Button>

              <ul className="mt-6 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}