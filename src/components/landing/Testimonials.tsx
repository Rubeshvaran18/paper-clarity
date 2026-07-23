const items = [
  { quote: "Papertwin cut my literature review from weeks to days. The auto-generated diagrams are unreal.", name: "Dr. Lena Park", role: "Postdoc, MIT CSAIL" },
  { quote: "It's like Notion + ChatGPT, but for research. My lab can't go back.", name: "Arjun Mehra", role: "PhD candidate, Stanford" },
  { quote: "Diagrams that would take me an afternoon get generated in seconds.", name: "Sofia Lindgren", role: "ML Engineer, DeepMind" },
];
export function Testimonials() {
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Loved by researchers</h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {items.map((t) => (
            <figure key={t.name} className="rounded-2xl border border-border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:shadow-elegant">
              <blockquote className="text-sm leading-relaxed">"{t.quote}"</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-primary text-xs font-semibold text-white">
                  {t.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}