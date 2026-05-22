import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { Send, Sparkles, Mic, Paperclip, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { papers, chatPrompts } from "@/lib/mock-data";

export const Route = createFileRoute("/app/chat")({ component: ChatPage });

type Msg = { role: "user" | "assistant"; content: string };

function ChatPage() {
  const [active, setActive] = useState(papers[0].id);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi! I've read **Attention Is All You Need**. Ask me anything — I'll explain, summarize, or generate study material from it." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const send = (text: string) => {
    if (!text.trim() || streaming) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setStreaming(true);
    const replies = [
      "The Transformer abandons recurrence in favor of self-attention. Imagine a room of researchers where each person can directly speak to every other person at once — that's attention. This parallelism is why it trains so much faster than RNNs.",
      "The key innovation is multi-head attention: instead of one big attention computation, the model runs several in parallel, each focusing on different relationships (syntax, semantics, position).",
      "Positional encodings inject order into the otherwise position-agnostic attention mechanism using sinusoids of different frequencies.",
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    let i = 0;
    setMessages((m) => [...m, { role: "assistant", content: "" }]);
    const t = setInterval(() => {
      i += 3;
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: reply.slice(0, i) };
        return copy;
      });
      if (i >= reply.length) {
        clearInterval(t);
        setStreaming(false);
      }
    }, 25);
  };

  return (
    <div className="mx-auto grid h-[calc(100vh-8rem)] max-w-7xl gap-4 lg:grid-cols-[260px_1fr]">
      <aside className="hidden flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-card lg:flex">
        <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Papers</div>
        {papers.slice(0, 6).map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p.id)}
            className={`rounded-xl px-3 py-2 text-left text-xs transition ${active === p.id ? "bg-primary/10 text-primary" : "hover:bg-accent"}`}
          >
            <div className="line-clamp-2 font-medium">{p.title}</div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">{p.year}</div>
          </button>
        ))}
      </aside>

      <div className="flex min-h-0 flex-col rounded-2xl border border-border bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary text-white shadow-glow">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold">Chat with paper</div>
              <div className="text-[11px] text-muted-foreground">{papers.find((p) => p.id === active)?.title}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-gradient-primary text-white"}`}>
                {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/60"}`}>
                {m.content || <span className="opacity-50">…</span>}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="space-y-3 border-t border-border p-4">
          <div className="flex flex-wrap gap-1.5">
            {chatPrompts.map((p) => (
              <button key={p} onClick={() => send(p)} className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-primary hover:text-primary">
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 shadow-card focus-within:ring-2 focus-within:ring-primary/40"
          >
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><Paperclip className="h-4 w-4 text-muted-foreground" /></Button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about this paper…"
              className="flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8"><Mic className="h-4 w-4 text-muted-foreground" /></Button>
            <Button type="submit" size="icon" className="h-8 w-8 rounded-lg bg-gradient-primary"><Send className="h-4 w-4" /></Button>
          </form>
        </div>
      </div>
    </div>
  );
}