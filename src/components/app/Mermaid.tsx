import { useEffect, useRef, useState } from "react";

let mermaidPromise: Promise<any> | null = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((m) => {
      m.default.initialize({ startOnLoad: false, theme: "default", securityLevel: "strict", fontFamily: "ui-sans-serif, system-ui, sans-serif", htmlLabels: false, flowchart: { htmlLabels: false } });
      return m.default;
    });
  }
  return mermaidPromise;
}

export function Mermaid({ chart, id }: { chart: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = await loadMermaid();
        const renderId = `m-${id ?? Math.random().toString(36).slice(2)}`;
        const { svg } = await mermaid.render(renderId, chart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
          setErr(null);
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? "Failed to render diagram");
      }
    })();
    return () => { cancelled = true; };
  }, [chart, id]);
  if (err) return <pre className="overflow-auto rounded-md bg-muted p-3 text-xs text-muted-foreground">{chart}</pre>;
  return <div ref={ref} className="mermaid-host flex w-full items-center justify-center overflow-auto [&_svg]:max-w-full [&_svg]:h-auto" />;
}