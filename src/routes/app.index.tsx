import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import { ArrowUpRight, FileText, Presentation, Sparkles, TrendingUp } from "lucide-react";
import { UploadZone } from "@/components/app/UploadZone";
import { PaperCard } from "@/components/app/PaperCard";
import { getDashboardStats, listPapers } from "@/lib/papers.functions";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard | Papertwin" }, { name: "description", content: "Upload research papers and explore your personal Papertwin research dashboard." }, { property: "og:title", content: "Dashboard | Papertwin" }, { property: "og:description", content: "Upload research papers and explore your personal Papertwin research dashboard." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: Dashboard,
});

const PALETTE = ["hsl(217 91% 60%)", "hsl(250 80% 65%)", "hsl(280 70% 60%)", "hsl(190 80% 55%)", "hsl(330 75% 60%)"];

function Dashboard() {
  const { user } = useAuth();
  const getStats = useServerFn(getDashboardStats);
  const listAll = useServerFn(listPapers);
  const statsQ = useQuery({ queryKey: ["dashboard"], queryFn: () => getStats(), enabled: !!user });
  const papersQ = useQuery({ queryKey: ["papers"], queryFn: () => listAll(), enabled: !!user });

  const counts = statsQ.data?.counts ?? { papers: 0, visuals: 0, presentations: 0 };
  const week = statsQ.data?.week ?? [];
  const breakdown = (statsQ.data?.visualBreakdown ?? []).map((b, i) => ({ ...b, color: PALETTE[i % PALETTE.length] }));

  const stats = [
    { label: "Papers analyzed", value: counts.papers, icon: FileText },
    { label: "Visuals generated", value: counts.visuals, icon: Sparkles },
    { label: "Presentations", value: counts.presentations, icon: Presentation },
  ];

  const firstName = (user?.user_metadata?.name as string | undefined)?.split(" ")[0]
    ?? user?.email?.split("@")[0] ?? "researcher";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {firstName} 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">Upload a paper to get instant summaries, visuals, and citations.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-card">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> All systems operational
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="group rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-elegant">
            <div className="flex items-center justify-between">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-4 w-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                <TrendingUp className="h-3 w-3" /> live
              </span>
            </div>
            <div className="mt-4 text-2xl font-semibold tracking-tight">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><UploadZone /></div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-sm font-semibold">Visuals by type</div>
          <div className="text-xs text-muted-foreground">All time</div>
          <div className="mt-4 h-40">
            {breakdown.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={breakdown} dataKey="value" innerRadius={36} outerRadius={56} paddingAngle={3} stroke="none">
                    {breakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-xs text-muted-foreground">No visuals yet</div>
            )}
          </div>
          <div className="mt-2 space-y-1.5">
            {breakdown.map((i) => (
              <div key={i.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: i.color }} />{i.name}</div>
                <span className="font-medium">{i.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="text-sm font-semibold">This week</div>
        <div className="text-xs text-muted-foreground">Papers processed and insights generated</div>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={week}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity={0.5} /><stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity={0} /></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(250 80% 65%)" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(250 80% 65%)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="insights" stroke="hsl(250 80% 65%)" fill="url(#g2)" strokeWidth={2} />
              <Area type="monotone" dataKey="papers" stroke="hsl(217 91% 60%)" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Recent uploads</h2>
            <p className="text-xs text-muted-foreground">Pick up where you left off</p>
          </div>
          <Link to="/app/papers" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
            View all <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        {papersQ.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : (papersQ.data?.length ?? 0) === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
            No papers yet — upload your first PDF above to get started.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(papersQ.data ?? []).slice(0, 6).map((p: any) => <PaperCard key={p.id} paper={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}