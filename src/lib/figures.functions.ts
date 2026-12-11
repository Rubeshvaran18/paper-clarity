import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAIText } from "./ai.server";

async function loadPaper(supabase: any, paperId: string) {
  const { data, error } = await supabase
    .from("papers")
    .select("id, title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text, authors, year, keywords")
    .eq("id", paperId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Paper not found");
  return data;
}

function paperContext(p: any) {
  return [
    `Title: ${p.title}`,
    p.authors?.length ? `Authors: ${p.authors.join(", ")}` : "",
    p.year ? `Year: ${p.year}` : "",
    p.abstract && `Abstract: ${p.abstract}`,
    p.summary && `Summary: ${p.summary}`,
    p.key_takeaways?.length ? `Key takeaways:\n- ${p.key_takeaways.join("\n- ")}` : "",
    p.methodology && `Methodology: ${p.methodology}`,
    p.results && `Results: ${p.results}`,
    p.conclusion && `Conclusion: ${p.conclusion}`,
  ].filter(Boolean).join("\n\n");
}

// ============ INFOGRAPHIC ============
export const getInfographic = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("visuals")
      .select("id,type,title,content,paper_id,created_at")
      .eq("paper_id", data.paperId)
      .eq("type", "infographic")
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(error.message);
    return rows?.[0] ?? null;
  });

export const generateInfographic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; force?: boolean }) => z.object({
    paperId: z.string().uuid(), force: z.boolean().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { reuseInfographicRequest } = await import("./infographic-cache.server");
    return reuseInfographicRequest(userId, data.paperId, async () => {
    if (!data.force) {
      const { data: existing, error } = await supabase
        .from("visuals").select("id,type,title,content,paper_id,created_at")
        .eq("paper_id", data.paperId).eq("type", "infographic")
        .order("created_at", { ascending: false }).limit(1);
      // A failed cache read must not trigger an unnecessary paid request.
      if (error) throw new Error("Couldn't check your saved image. Please try again.");
      if (existing?.[0]) return existing[0];
    }
    const paper = await loadPaper(supabase, data.paperId);
    const ctx = paperContext(paper);
    const { generateAIImage } = await import("./ai-image.server");
    const prompt = `A single clean, easy-to-understand one-page scientific infographic summarizing the research paper below. Modern flat-vector infographic style with a soft blue and white palette, icons, arrows, and simple flow-diagram sections. Include short labeled sections for: Research Objective, Methodology / Workflow, Key Findings, and Conclusion. Use concise text labels (a few words each), not paragraphs. Well-organized grid layout, publication quality, high resolution, white background, no watermarks, no page numbers, no fake logos. Title at top: "${(paper.title || "Research Summary").slice(0, 80)}".\n\nPaper details to visualize:\n${ctx.slice(0, 6000)}`;
    const dataUrl = await generateAIImage(prompt);
    const { data: saved, error } = await supabase.from("visuals").insert({
      paper_id: data.paperId, user_id: userId, type: "infographic",
      title: `${paper.title || "Paper"} — Visual Summary`,
      content: { kind: "image", dataUrl, prompt: "auto-infographic" },
    }).select("id,type,title,content,paper_id,created_at").single();
    if (error) throw new Error(error.message);
    // Save successfully before removing previous versions, preserving the cache
    // when either generation or persistence fails.
    await supabase.from("visuals").delete().eq("paper_id", data.paperId).eq("type", "infographic").neq("id", saved.id).lt("created_at", saved.created_at);
    return saved;
    });
  });

// ============ FIGURE EXTRACTION ============
export type ExtractedFigure = {
  key: string;
  kind: "figure" | "table" | "graph" | "image";
  number: string | null;
  caption: string;
  context: string;
};

function extractFiguresFromText(text: string): ExtractedFigure[] {
  if (!text) return [];
  // Match captions like "Figure 1: ...", "Fig. 2 - ...", "Table 3. ..."
  const patterns: { re: RegExp; kind: ExtractedFigure["kind"] }[] = [
    { re: /(?:^|\n)\s*(Figure|Fig\.?)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "figure" },
    { re: /(?:^|\n)\s*(Table)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "table" },
    { re: /(?:^|\n)\s*(Chart|Graph|Plot|Scheme)\s*([0-9]+[A-Za-z]?)\s*[:.\-–]\s*([^\n]{5,400})/gi, kind: "graph" },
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

export const listPaperFigures = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const paper = await loadPaper(context.supabase, data.paperId);
    const figures = extractFiguresFromText(paper.raw_text ?? "");
    return { paperTitle: paper.title as string, figures };
  });

export const explainFigure = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; figure: { kind: string; number: string | null; caption: string; context: string } }) =>
    z.object({
      paperId: z.string().uuid(),
      figure: z.object({
        kind: z.string().max(20),
        number: z.string().max(10).nullable(),
        caption: z.string().max(600),
        context: z.string().max(4000),
      }),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const paper = await loadPaper(context.supabase, data.paperId);
    const { figure } = data;
    const kindGuidance: Record<string, string> = {
      graph: "Explain the axes (what each represents and units), the trends and patterns shown, notable observations, and what conclusion the authors draw from it.",
      figure: "Explain what the figure shows visually, what scientific concept it illustrates, and why the authors include it.",
      table: "Summarize the important values and comparisons, highlight the biggest differences, and state what conclusion is supported.",
      image: "Describe what is visible, what scientific concept it depicts, and its relevance.",
    };
    const guidance = kindGuidance[figure.kind] ?? kindGuidance.figure;
    const text = await callAIText([
      { role: "system", content: `You are a research tutor who explains figures from academic papers in clear, simple language for students. Be accurate and concise. Return well-structured Markdown with short sections: **What it shows**, **Key observations**, **Why it matters**. ${guidance}` },
      { role: "user", content: `Paper title: ${paper.title}\n\nCaption: ${figure.caption}\n\nSurrounding context from the paper:\n${figure.context}\n\nBriefly summarize this ${figure.kind} for a non-expert reader.` },
    ]);
    return { explanation: text };
  });