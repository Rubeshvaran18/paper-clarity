import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import { ArrowUpRight, Brain, FileText, Sparkles, TrendingUp, Zap } from "lucide-react";
import { UploadZone } from "@/components/app/UploadZone";
import { PaperCard } from "@/components/app/PaperCard";
import { papers, studyStats, insightBreakdown } from "@/lib/mock-data";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

const stats = [
  { label: "Papers analyzed", value: "47", delta: "+12%", icon: FileText },
  { label: "Visuals generated", value: "312", delta: "+38%", icon: Sparkles },
  { label: "Hours saved", value: "84", delta: "+24%", icon: Zap },
  { label: "AI insights", value: "1,204", delta: "+9%", icon: Brain },
];

function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, Aria 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here's what's happening in your research workspace.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-card">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          All systems operational
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="group rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-elegant">
            <div className="flex items-center justify-between">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-4 w-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-3 w-3" /> {s.delta}
              </span>
            </div>
            <div className="mt-4 text-2xl font-semibold tracking-tight">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upload + charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UploadZone />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">AI insights this week</div>
              <div className="text-xs text-muted-foreground">By visual type</div>
            </div>
          </div>
          <div className="mt-4 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={insightBreakdown} dataKey="value" innerRadius={36} outerRadius={56} paddingAngle={3} stroke="none">
                  {insightBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {insightBreakdown.map((i) => (
              <div key={i.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: i.color }} />
                  {i.name}
                </div>
                <span className="font-medium">{i.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity chart */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Study activity</div>
            <div className="text-xs text-muted-foreground">Papers processed and insights generated</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" /> Papers</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary/40" /> Insights</span>
          </div>
        </div>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={studyStats}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(250 80% 65%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(250 80% 65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="insights" stroke="hsl(250 80% 65%)" fill="url(#g2)" strokeWidth={2} />
              <Area type="monotone" dataKey="papers" stroke="hsl(217 91% 60%)" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent papers */}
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {papers.slice(0, 6).map((p) => (
            <PaperCard key={p.id} paper={p} />
          ))}
        </div>
      </div>
    </div>
  );
}