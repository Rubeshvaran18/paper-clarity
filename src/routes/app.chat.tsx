import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { Send, Sparkles, Bot, User, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { listPapers } from "@/lib/papers.functions";
import { listChat, sendChat } from "@/lib/chat.functions";

export const Route = createFileRoute("/app/chat")({
  component: ChatPage,
  validateSearch: (s: Record<string, unknown>) => ({ paperId: (s.paperId as string) || undefined }),
});

function ChatPage() {
  const search = Route.useSearch();
  const list = useServerFn(listPapers);
  const papersQ = useQuery({ queryKey: ["papers"], queryFn: () => list() });
  const ready = (papersQ.data ?? []).filter((p: any) => p.status === "processed");
  const [active, setActive] = useState<string | null>(search.paperId ?? null);
  useEffect(() => {
    if (!active && ready.length) setActive(ready[0].id);
  }, [ready, active]);

  if (papersQ.isLoading) return <div className="p-6"><Loader2 className="h-5 w-5 animate-spin" /></div>;
  if (!ready.length) return <div className="mx-auto max-w-2xl p-10 text-center text-sm text-muted-foreground">Upload a paper first to chat with it.</div>;

  return (
    <div className="mx-auto grid h-[calc(100vh-8rem)] max-w-7xl gap-4 lg:grid-cols-[260px_1fr]">
      <aside className="hidden flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-card lg:flex overflow-y-auto">
        <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Papers</div>
        {ready.map((p: any) => (
          <button key={p.id} onClick={() => setActive(p.id)} className={`rounded-xl px-3 py-2 text-left text-xs transition ${active === p.id ? "bg-primary/10 text-primary" : "hover:bg-accent"}`}>
            <div className="line-clamp-2 font-medium">{p.title}</div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">{p.year ?? "—"}</div>
          </button>
        ))}
      </aside>
      {active && <ChatPanel paperId={active} title={ready.find((p: any) => p.id === active)?.title ?? ""} />}
    </div>
  );
}

function ChatPanel({ paperId, title }: { paperId: string; title: string }) {
  const qc = useQueryClient();
  const list = useServerFn(listChat);
  const send = useServerFn(sendChat);
  const msgsQ = useQuery({ queryKey: ["chat", paperId], queryFn: () => list({ data: { paperId } }) });
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgsQ.data]);

  const m = useMutation({
    mutationFn: (message: string) => send({ data: { paperId, message } }),
    onMutate: (message) => {
      qc.setQueryData(["chat", paperId], (old: any) => [...(old ?? []), { id: "tmp-" + Date.now(), role: "user", content: message, created_at: new Date().toISOString() }]);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat", paperId] }),
    onError: (e: any) => { qc.invalidateQueries({ queryKey: ["chat", paperId] }); alert(e?.message ?? "Failed"); },
  });

  const messages = msgsQ.data ?? [];
  const prompts = ["Summarize in 3 bullets", "Explain like I'm 5", "What's the methodology?", "Key limitations?"];

  return (
    <div className="flex min-h-0 flex-col rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary text-white shadow-glow"><Sparkles className="h-4 w-4" /></div>
        <div>
          <div className="text-sm font-semibold">Chat with paper</div>
          <div className="text-[11px] text-muted-foreground line-clamp-1">{title}</div>
        </div>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && <div className="text-center text-sm text-muted-foreground">Ask me anything about this paper.</div>}
        {messages.map((msg: any) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-gradient-primary text-white"}`}>
              {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/60"}`}>
              <div className="prose prose-sm dark:prose-invert max-w-none [&>*]:my-1"><ReactMarkdown>{msg.content}</ReactMarkdown></div>
            </div>
          </div>
        ))}
        {m.isPending && <div className="flex gap-3"><div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary text-white"><Bot className="h-4 w-4" /></div><div className="rounded-2xl bg-muted/60 px-4 py-2.5"><Loader2 className="h-4 w-4 animate-spin" /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="space-y-3 border-t border-border p-4">
        <div className="flex flex-wrap gap-1.5">
          {prompts.map((p) => (
            <button key={p} onClick={() => m.mutate(p)} disabled={m.isPending} className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-primary hover:text-primary disabled:opacity-50">{p}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (input.trim() && !m.isPending) { m.mutate(input); setInput(""); } }} className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 shadow-card focus-within:ring-2 focus-within:ring-primary/40">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything about this paper…" className="flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground" />
          <Button type="submit" size="icon" className="h-8 w-8 rounded-lg bg-gradient-primary" disabled={m.isPending}><Send className="h-4 w-4" /></Button>
        </form>
      </div>
    </div>
  );
}