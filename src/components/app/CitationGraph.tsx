import { useEffect, useMemo, useRef, useState } from "react";

export type CitationNode = {
  id: string;
  title: string;
  authors?: string | null;
  year?: number | null;
  relation?: string | null;
  paperTitle?: string;
};

type Node = CitationNode & { x: number; y: number; vx: number; vy: number; cluster: number };
type Edge = { source: number; target: number };

export function CitationGraph({
  nodes: input,
  onSelect,
}: {
  nodes: CitationNode[];
  onSelect?: (n: CitationNode | null) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tick, setTick] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const dragRef = useRef<{ id: string | null; ox: number; oy: number } | null>(null);
  const panRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const W = 900, H = 560;

  // Cluster by paper (source paper) — first token of paperTitle
  const state = useMemo(() => {
    const clusters = new Map<string, number>();
    const nodes: Node[] = input.map((n, i) => {
      const key = n.paperTitle ?? "misc";
      if (!clusters.has(key)) clusters.set(key, clusters.size);
      const angle = (i / Math.max(1, input.length)) * Math.PI * 2;
      return {
        ...n,
        x: W / 2 + Math.cos(angle) * 180 + Math.random() * 20,
        y: H / 2 + Math.sin(angle) * 140 + Math.random() * 20,
        vx: 0, vy: 0,
        cluster: clusters.get(key)!,
      };
    });
    // Edges: connect nodes within same cluster in a ring
    const edges: Edge[] = [];
    const byCluster = new Map<number, number[]>();
    nodes.forEach((n, i) => {
      const arr = byCluster.get(n.cluster) ?? [];
      arr.push(i); byCluster.set(n.cluster, arr);
    });
    byCluster.forEach((arr) => {
      for (let i = 0; i < arr.length; i++) {
        edges.push({ source: arr[i], target: arr[(i + 1) % arr.length] });
      }
    });
    return { nodes, edges, clusterCount: clusters.size };
  }, [input]);

  // Simple force simulation
  useEffect(() => {
    let raf = 0;
    let iter = 0;
    const step = () => {
      const { nodes, edges } = state;
      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist2 = dx * dx + dy * dy + 0.01;
          const f = 1400 / dist2;
          const dist = Math.sqrt(dist2);
          const fx = (dx / dist) * f, fy = (dy / dist) * f;
          a.vx -= fx; a.vy -= fy; b.vx += fx; b.vy += fy;
        }
      }
      // Spring
      for (const e of edges) {
        const a = nodes[e.source], b = nodes[e.target];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
        const target = 90;
        const f = (dist - target) * 0.03;
        const fx = (dx / dist) * f, fy = (dy / dist) * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
      // Center gravity
      for (const n of nodes) {
        n.vx += (W / 2 - n.x) * 0.005;
        n.vy += (H / 2 - n.y) * 0.005;
        n.vx *= 0.85; n.vy *= 0.85;
        if (dragRef.current?.id !== n.id) { n.x += n.vx; n.y += n.vy; }
      }
      iter++;
      setTick((t) => t + 1);
      if (iter < 200) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const colors = ["hsl(217 91% 60%)", "hsl(280 80% 60%)", "hsl(160 70% 45%)", "hsl(30 90% 55%)", "hsl(340 80% 60%)", "hsl(200 80% 50%)"];

  const onWheel: React.WheelEventHandler<SVGSVGElement> = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setTransform((t) => ({ ...t, k: Math.max(0.3, Math.min(3, t.k * factor)) }));
  };

  const onNodePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = { id, ox: e.clientX, oy: e.clientY };
  };
  const onPointerMove: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (dragRef.current?.id) {
      const n = state.nodes.find((x) => x.id === dragRef.current!.id);
      if (n) {
        const rect = svgRef.current!.getBoundingClientRect();
        n.x = (e.clientX - rect.left - transform.x) / transform.k;
        n.y = (e.clientY - rect.top - transform.y) / transform.k;
        n.vx = n.vy = 0;
        setTick((t) => t + 1);
      }
    } else if (panRef.current) {
      setTransform((t) => ({ ...t, x: panRef.current!.tx + (e.clientX - panRef.current!.x), y: panRef.current!.ty + (e.clientY - panRef.current!.y) }));
    }
  };
  const onPointerUp = () => { dragRef.current = null; panRef.current = null; };
  const onSvgPointerDown: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (e.target === svgRef.current) panRef.current = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y };
  };

  const exportSvg = () => {
    const svg = svgRef.current; if (!svg) return;
    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "citation-graph.svg"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full rounded-2xl border border-border bg-background touch-none select-none"
        style={{ aspectRatio: `${W}/${H}` }}
        onWheel={onWheel}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerDown={onSvgPointerDown}
      >
        <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}>
          {state.edges.map((e, i) => {
            const a = state.nodes[e.source], b = state.nodes[e.target];
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="hsl(var(--border))" strokeWidth={1} opacity={0.6} />;
          })}
          {state.nodes.map((n) => {
            const isSel = n.id === selected;
            return (
              <g key={n.id} transform={`translate(${n.x} ${n.y})`} style={{ cursor: "grab" }}
                onPointerDown={(e) => onNodePointerDown(e, n.id)}
                onClick={(e) => { e.stopPropagation(); setSelected(n.id); onSelect?.(n); }}
              >
                <circle r={isSel ? 14 : 10} fill={colors[n.cluster % colors.length]} stroke={isSel ? "hsl(var(--primary))" : "white"} strokeWidth={isSel ? 3 : 2} />
                <text x={14} y={4} className="text-[10px] fill-current" style={{ pointerEvents: "none" }}>
                  {n.title.length > 40 ? n.title.slice(0, 40) + "…" : n.title}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="absolute right-3 top-3 flex flex-col gap-1">
        <button onClick={() => setTransform((t) => ({ ...t, k: Math.min(3, t.k * 1.2) }))} className="rounded-md border border-border bg-card px-2 py-1 text-xs shadow-sm hover:bg-accent">+</button>
        <button onClick={() => setTransform((t) => ({ ...t, k: Math.max(0.3, t.k / 1.2) }))} className="rounded-md border border-border bg-card px-2 py-1 text-xs shadow-sm hover:bg-accent">−</button>
        <button onClick={() => setTransform({ x: 0, y: 0, k: 1 })} className="rounded-md border border-border bg-card px-2 py-1 text-[10px] shadow-sm hover:bg-accent">Reset</button>
        <button onClick={exportSvg} className="rounded-md border border-border bg-card px-2 py-1 text-[10px] shadow-sm hover:bg-accent">SVG</button>
      </div>
      <div className="pointer-events-none absolute left-3 bottom-3 rounded-md bg-card/80 backdrop-blur px-2 py-1 text-[10px] text-muted-foreground">
        {state.nodes.length} nodes · {state.clusterCount} clusters · scroll to zoom · drag nodes
      </div>
    </div>
  );
}