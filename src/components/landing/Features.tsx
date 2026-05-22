import { Brain, FileText, GitBranch, MessageSquare, Network, Sparkles, Zap, BookOpen } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI Summaries", desc: "Abstract, methodology, results and conclusions — distilled in plain English." },
  { icon: GitBranch, title: "Auto Diagrams", desc: "Flowcharts, architecture diagrams and process maps generated automatically." },
  { icon: Network, title: "Mind Maps", desc: "Visual concept maps that connect ideas across your library." },
  { icon: MessageSquare, title: "Chat with paper", desc: "Ask anything. Get streaming, citation-aware answers in seconds." },
  { icon: BookOpen, title: "Flashcards & quizzes", desc: "Turn complex papers into spaced-repetition study material instantly." },
  { icon: Network, title: "Citation Graph", desc: "Explore the network of authors, references and influence around any paper." },
  { icon: Brain, title: "Beginner mode", desc: "Re-explain any section at the level of a curious 12-year-old." },
  { icon: FileText, title: "PPT export", desc: "Generate ready-to-present slide decks from any paper in one click." },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Zap className="h-3 w-3 text-primary" /> Built for researchers
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything your reading stack is missing
          </h2>
          <p className="mt-3 text-muted-foreground">
            Papertwin pairs a powerful AI engine with delightful, visual tools that make dense research a joy to read.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-white shadow-glow">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}