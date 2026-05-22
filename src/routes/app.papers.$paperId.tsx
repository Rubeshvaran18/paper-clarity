import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Download, FileText, MessageSquare, Network, Share2, Star, BookOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { papers } from "@/lib/mock-data";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/app/papers/$paperId")({
  component: PaperDetail,
  notFoundComponent: () => <div className="p-6">Paper not found.</div>,
});

function PaperDetail() {
  const { paperId } = Route.useParams();
  const paper = papers.find((p) => p.id === paperId);
  if (!paper) throw notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link to="/app/papers" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to papers
      </Link>

      <div className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${paper.color} p-6 text-white shadow-elegant`}>
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] backdrop-blur">
              {paper.journal} · {paper.year} · {paper.pages} pages
            </div>
            <h1 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">{paper.title}</h1>
            <p className="mt-2 text-sm text-white/85">{paper.authors.join(", ")}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {paper.tags.map((t) => (
                <span key={t} className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] backdrop-blur">{t}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25 border-0"><Star className="mr-2 h-4 w-4" /> Save</Button>
            <Button size="sm" variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25 border-0"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
            <Button size="sm" className="rounded-full bg-white text-foreground hover:bg-white/90"><Download className="mr-2 h-4 w-4" /> Export</Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="rounded-xl bg-card p-1 shadow-card">
          <TabsTrigger value="summary" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Summary</TabsTrigger>
          <TabsTrigger value="visuals" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Visuals</TabsTrigger>
          <TabsTrigger value="concepts" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Key Concepts</TabsTrigger>
          <TabsTrigger value="chat" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">AI Chat</TabsTrigger>
          <TabsTrigger value="notes" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-6 space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-5">
              <Section title="Abstract" body={paper.abstract} />
              <Section title="Plain-English Summary" body={paper.summary} highlight />
              <Section title="Methodology" body={paper.methodology} />
              <Section title="Results" body={paper.results} />
              <Section title="Conclusion" body={paper.conclusion} />
            </div>
            <div className="space-y-5">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="text-sm font-semibold">Key takeaways</div>
                <ul className="mt-3 space-y-2">
                  {paper.keyTakeaways.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm">
                      <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="text-sm font-semibold">Keywords</div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {paper.keywords.map((k) => (
                    <span key={k} className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-accent-foreground">{k}</span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-gradient-soft p-5">
                <div className="text-sm font-semibold">Quick actions</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to="/app/chat" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><MessageSquare className="h-3.5 w-3.5 text-primary" /> Ask AI</Link>
                  <Link to="/app/flashcards" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><BookOpen className="h-3.5 w-3.5 text-primary" /> Flashcards</Link>
                  <Link to="/app/mindmaps" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><Network className="h-3.5 w-3.5 text-primary" /> Mind map</Link>
                  <Link to="/app/visuals" className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-accent"><FileText className="h-3.5 w-3.5 text-primary" /> Diagrams</Link>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="visuals" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-elegant">
              <div className="relative h-44 overflow-hidden bg-gradient-to-br from-primary/15 via-card to-card p-4">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/15 blur-2xl" />
                <div className="grid h-full grid-cols-3 gap-2">
                  {Array.from({ length: 9 }).map((_, k) => (
                    <div key={k} className="rounded-md bg-gradient-to-br from-primary/30 to-primary/10" style={{ opacity: 0.3 + ((i + k) % 5) * 0.15 }} />
                  ))}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Diagram</div>
                <div className="mt-1 text-sm font-medium">Visualization #{i}</div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="concepts" className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="text-sm font-semibold">Citation impact</div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ y: "2018", c: 200 }, { y: "2019", c: 1200 }, { y: "2020", c: 6400 }, { y: "2021", c: 18000 }, { y: "2022", c: 32000 }, { y: "2023", c: 54000 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="y" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="c" fill="hsl(217 91% 60%)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="chat" className="mt-6">
          <Link to="/app/chat" className="block rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground hover:border-primary hover:text-foreground">
            Open AI chat for this paper →
          </Link>
        </TabsContent>

        <TabsContent value="notes" className="mt-6">
          <textarea
            className="min-h-[300px] w-full resize-none rounded-2xl border border-border bg-card p-5 text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="Jot down your thoughts on this paper…"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ title, body, highlight }: { title: string; body: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border border-border p-5 shadow-card ${highlight ? "bg-gradient-soft" : "bg-card"}`}>
      <div className="text-sm font-semibold">{title}</div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}