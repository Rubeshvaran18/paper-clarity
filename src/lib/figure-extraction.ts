export type ExtractedFigure = {
  key: string;
  kind: "figure" | "table" | "graph" | "image";
  number: string | null;
  caption: string;
  context: string;
};

export function extractFiguresFromText(text: string): ExtractedFigure[] {
  if (!text) return [];
  // Match captions like "Figure 1: ...", "Fig. 2 - ...", "Table 3. ..."
  const patterns: { re: RegExp; kind: ExtractedFigure["kind"] }[] = [
    { re: /(?:^|\n|(?<=[.!?])\s+)\s*(Figure|Fig\.?)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "figure" },
    { re: /(?:^|\n|(?<=[.!?])\s+)\s*(Table)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "table" },
    { re: /(?:^|\n|(?<=[.!?])\s+)\s*(Chart|Graph|Plot|Scheme)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "graph" },
  ];
  const found = new Map<string, ExtractedFigure>();
  for (const { re, kind } of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const label = `${m[1]} ${m[2]}`.trim();
      const caption = m[3].trim().replace(/\s+/g, " ").slice(0, 400);
      const key = `${kind}-${m[2]}`.toLowerCase();
      if (found.has(key)) continue;
      const start = Math.max(0, m.index - 300);
      const end = Math.min(text.length, m.index + caption.length + 800);
      found.set(key, {
        key,
        kind,
        number: m[2] ?? null,
        caption: `${label}: ${caption}`,
        context: text.slice(start, end),
      });
    }
  }
  return Array.from(found.values()).sort((a, b) => {
    const na = parseInt(a.number ?? "0", 10);
    const nb = parseInt(b.number ?? "0", 10);
    if (a.kind !== b.kind) return a.kind.localeCompare(b.kind);
    return na - nb;
  });
}

