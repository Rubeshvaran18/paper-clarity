import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAITool } from "./ai.server";

async function loadPaperContext(supabase: any, paperId: string) {
  const { data, error } = await supabase
    .from("papers")
    .select("title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text, authors, year")
    .eq("id", paperId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Paper not found");
  return [
    `Title: ${data.title}`,
    data.authors?.length ? `Authors: ${data.authors.join(", ")}` : "",
    data.year ? `Year: ${data.year}` : "",
    data.abstract && `Abstract: ${data.abstract}`,
    data.summary && `Summary: ${data.summary}`,
    data.key_takeaways?.length ? `Key takeaways:\n- ${data.key_takeaways.join("\n- ")}` : "",
    data.methodology && `Methodology: ${data.methodology}`,
    data.results && `Results: ${data.results}`,
    data.conclusion && `Conclusion: ${data.conclusion}`,
    data.raw_text && `Excerpt:\n${String(data.raw_text).slice(0, 12000)}`,
  ].filter(Boolean).join("\n\n");
}

// ============ FLASHCARDS ============
export const generateFlashcards = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; count?: number }) => z.object({
    paperId: z.string().uuid(), count: z.number().int().min(3).max(20).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const ctx = await loadPaperContext(supabase, data.paperId);
    const count = data.count ?? 10;
    const result = await callAITool<{ cards: { question: string; answer: string; difficulty: "easy" | "medium" | "hard" }[] }>({
      messages: [
        { role: "system", content: "Generate high-quality study flashcards from the given paper. Mix conceptual, definitional, and applied questions." },
        { role: "user", content: `Create ${count} flashcards from this paper.\n\n${ctx}` },
      ],
      tool: {
        name: "save_flashcards", description: "Save flashcards",
        parameters: {
          type: "object",
          properties: {
            cards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" },
                  difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                },
                required: ["question", "answer", "difficulty"], additionalProperties: false,
              },
            },
          }, required: ["cards"], additionalProperties: false,
        },
      },
    });
    const rows = result.cards.map((c) => ({ paper_id: data.paperId, user_id: userId, question: c.question, answer: c.answer, difficulty: c.difficulty }));
    if (rows.length) await supabase.from("flashcards").insert(rows);
    return { count: rows.length };
  });

export const listFlashcards = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId?: string }) => z.object({ paperId: z.string().uuid().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("flashcards").select("id,question,answer,difficulty,paper_id,created_at").order("created_at", { ascending: false });
    if (data?.paperId) q = q.eq("paper_id", data.paperId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

// ============ VISUALS ============
export const generateVisual = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; type: "flowchart" | "architecture" | "timeline" | "comparison" | "mindmap" }) => z.object({
    paperId: z.string().uuid(),
    type: z.enum(["flowchart", "architecture", "timeline", "comparison", "mindmap"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const ctx = await loadPaperContext(supabase, data.paperId);
    const typeMap: Record<string, string> = {
      flowchart: "Mermaid flowchart (graph TD) showing the methodology pipeline.",
      mindmap: "Mermaid mindmap of the paper's core concepts.",
      architecture: "Mermaid flowchart (graph LR) showing the system/model architecture.",
      timeline: "Mermaid timeline of the research evolution / experiment phases.",
      comparison: "Mermaid flowchart comparing the approach with prior work (graph LR with subgraphs).",
    };
    const result = await callAITool<{ title: string; mermaid: string }>({
      messages: [
        { role: "system", content: "You produce valid Mermaid.js diagram source code. Output MUST be syntactically valid Mermaid. Keep node labels short. Do not wrap in code fences." },
        { role: "user", content: `${typeMap[data.type]}\n\nPaper:\n${ctx}` },
      ],
      tool: {
        name: "save_visual", description: "Save mermaid diagram",
        parameters: {
          type: "object",
          properties: { title: { type: "string" }, mermaid: { type: "string" } },
          required: ["title", "mermaid"], additionalProperties: false,
        },
      },
    });
    const { data: saved, error } = await supabase.from("visuals").insert({
      paper_id: data.paperId, user_id: userId, type: data.type, title: result.title,
      content: { mermaid: result.mermaid },
    }).select("id,type,title,content,paper_id,created_at").single();
    if (error) throw new Error(error.message);
    return saved;
  });

export const listVisuals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId?: string }) => z.object({ paperId: z.string().uuid().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("visuals").select("id,type,title,content,paper_id,created_at").order("created_at", { ascending: false });
    if (data?.paperId) q = q.eq("paper_id", data.paperId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const deleteVisual = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("visuals").delete().eq("id", data.id);
    return { ok: true };
  });

// ============ AI IMAGE VISUALS ============
const STYLE_PROMPTS: Record<string, string> = {
  realistic: "photorealistic, high detail, natural lighting, publication quality",
  vector: "flat vector illustration, clean lines, minimal color palette, editorial style",
  "3d": "3D rendered, soft studio lighting, subtle shadows, isometric where relevant",
  handdrawn: "hand-drawn scientific sketch, ink and light watercolor, textbook style",
  infographic: "modern infographic, labeled callouts, bold sans-serif typography, flat colors",
};

export const generateVisualImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId?: string; prompt: string; style?: string; category?: string; title?: string }) => z.object({
    paperId: z.string().uuid().optional(),
    prompt: z.string().min(3).max(1000),
    style: z.string().max(40).optional(),
    category: z.string().max(40).optional(),
    title: z.string().max(200).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { generateAIImage } = await import("./ai-image.server");
    const style = data.style ?? "realistic";
    const styleHint = STYLE_PROMPTS[style] ?? STYLE_PROMPTS.realistic;
    let paperContext = "";
    if (data.paperId) {
      const { data: p } = await supabase.from("papers").select("title,summary,keywords").eq("id", data.paperId).maybeSingle() as { data: any };
      if (p) paperContext = ` Related to research paper "${p.title}"${p.keywords?.length ? ` (${p.keywords.slice(0, 5).join(", ")})` : ""}.`;
    }
    const fullPrompt = `Scientifically accurate ${data.category ?? "illustration"}: ${data.prompt}.${paperContext} Style: ${styleHint}. Include clear labels where appropriate. White background, high resolution, no watermarks.`;
    const dataUrl = await generateAIImage(fullPrompt);
    const { data: saved, error } = await supabase.from("visuals").insert({
      paper_id: (data.paperId ?? null) as any,
      user_id: userId,
      type: data.category ?? "illustration",
      title: data.title ?? data.prompt.slice(0, 80),
      content: { kind: "image", dataUrl, prompt: data.prompt, style, category: data.category ?? "illustration" },
    }).select("id,type,title,content,paper_id,created_at").single();
    if (error) throw new Error(error.message);
    return saved;
  });

export const regenerateVisualImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; prompt?: string; style?: string }) => z.object({
    id: z.string().uuid(),
    prompt: z.string().min(3).max(1000).optional(),
    style: z.string().max(40).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: v } = await supabase.from("visuals").select("*").eq("id", data.id).maybeSingle() as { data: any };
    if (!v) throw new Error("Visual not found");
    const { generateAIImage } = await import("./ai-image.server");
    const prompt = data.prompt ?? v.content?.prompt ?? v.title;
    const style = data.style ?? v.content?.style ?? "realistic";
    const styleHint = STYLE_PROMPTS[style] ?? STYLE_PROMPTS.realistic;
    const fullPrompt = `Scientifically accurate illustration: ${prompt}. Style: ${styleHint}. Clear labels, white background, high resolution.`;
    const dataUrl = await generateAIImage(fullPrompt);
    const { data: saved, error } = await supabase.from("visuals").update({
      content: { ...(v.content ?? {}), kind: "image", dataUrl, prompt, style },
    }).eq("id", data.id).select("id,type,title,content,paper_id,created_at").single();
    if (error) throw new Error(error.message);
    return saved;
  });

export const toggleVisualFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; favorite: boolean }) => z.object({ id: z.string().uuid(), favorite: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: v } = await context.supabase.from("visuals").select("content").eq("id", data.id).maybeSingle() as { data: any };
    if (!v) throw new Error("Not found");
    await context.supabase.from("visuals").update({ content: { ...(v.content ?? {}), favorite: data.favorite } }).eq("id", data.id);
    return { ok: true };
  });

// Plan and generate a full curated set of scientific visuals for a paper in one call.
export const autoGenerateVisualsForPaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; style?: string; count?: number }) => z.object({
    paperId: z.string().uuid(),
    style: z.string().max(40).optional(),
    count: z.number().int().min(3).max(8).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const ctx = await loadPaperContext(supabase, data.paperId);
    const style = data.style ?? "realistic";
    const count = data.count ?? 6;
    const plan = await callAITool<{ visuals: { title: string; category: string; prompt: string }[] }>({
      messages: [
        { role: "system", content: "You plan a curated set of high-value scientific visuals for a research paper. Each has a short title, a category (one of: illustration, pathway, molecular, cell, dna, lab, infographic), and a detailed image-generation prompt. Prompts must be scientifically accurate and publication-quality, with clearly labeled parts. Cover: methodology flowchart, key mechanism / process diagram, experimental setup, a results infographic, a conceptual overview, and one detailed structure or pathway most relevant to the paper. Do NOT include text like 'Figure 1'." },
        { role: "user", content: `Plan ${count} visuals for this paper.\n\n${ctx}` },
      ],
      tool: {
        name: "plan_visuals", description: "Plan visuals",
        parameters: {
          type: "object",
          properties: {
            visuals: {
              type: "array",
              items: {
                type: "object",
                properties: { title: { type: "string" }, category: { type: "string" }, prompt: { type: "string" } },
                required: ["title", "category", "prompt"], additionalProperties: false,
              },
            },
          }, required: ["visuals"], additionalProperties: false,
        },
      },
    });
    const { generateAIImage } = await import("./ai-image.server");
    const styleHint = STYLE_PROMPTS[style] ?? STYLE_PROMPTS.realistic;
    const items = (plan.visuals ?? []).slice(0, count);
    const results = await Promise.all(items.map(async (v) => {
      try {
        const fullPrompt = `Scientifically accurate ${v.category}: ${v.prompt}. Style: ${styleHint}. Include clear labels where appropriate. White background, high resolution, no watermarks, no page numbers.`;
        const dataUrl = await generateAIImage(fullPrompt);
        return { ...v, dataUrl };
      } catch (e) {
        return null;
      }
    }));
    const rows = results.filter(Boolean).map((r: any) => ({
      paper_id: data.paperId, user_id: userId, type: r.category, title: r.title,
      content: { kind: "image", dataUrl: r.dataUrl, prompt: r.prompt, style, category: r.category },
    }));
    if (rows.length) await supabase.from("visuals").insert(rows);
    return { count: rows.length };
  });

// ============ CITATIONS ============
export const extractCitations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const ctx = await loadPaperContext(supabase, data.paperId);
    const result = await callAITool<{ citations: { cited_title: string; cited_authors?: string; year?: number; relation?: string }[] }>({
      messages: [
        { role: "system", content: "Extract up to 20 referenced works (citations) from this paper. For each, give title, authors (comma-separated), publication year (if known), and a one-line relation describing why the paper cites it." },
        { role: "user", content: ctx },
      ],
      tool: {
        name: "save_citations", description: "Save citations",
        parameters: {
          type: "object",
          properties: {
            citations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  cited_title: { type: "string" },
                  cited_authors: { type: "string" },
                  year: { type: "integer" },
                  relation: { type: "string" },
                },
                required: ["cited_title"], additionalProperties: false,
              },
            },
          }, required: ["citations"], additionalProperties: false,
        },
      },
    });
    await supabase.from("citations").delete().eq("paper_id", data.paperId);
    const rows = (result.citations ?? []).map((c) => ({
      paper_id: data.paperId, user_id: userId,
      cited_title: c.cited_title, cited_authors: c.cited_authors ?? null,
      year: c.year ?? null, relation: c.relation ?? null,
    }));
    if (rows.length) await supabase.from("citations").insert(rows);
    return { count: rows.length };
  });

export const listCitations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId?: string }) => z.object({ paperId: z.string().uuid().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("citations").select("id,cited_title,cited_authors,year,relation,paper_id,created_at").order("created_at", { ascending: false });
    if (data?.paperId) q = q.eq("paper_id", data.paperId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

// ============ PRESENTATIONS ============
export const generatePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const ctx = await loadPaperContext(supabase, data.paperId);
    const result = await callAITool<{ title: string; slides: { title: string; bullets: string[]; notes?: string }[] }>({
      messages: [
        { role: "system", content: "Create a presentation outline (8-12 slides) from this paper. Each slide has a clear title and 3-6 concise bullets. Include a title slide and conclusion slide." },
        { role: "user", content: ctx },
      ],
      tool: {
        name: "save_presentation", description: "Save presentation",
        parameters: {
          type: "object",
          properties: {
            title: { type: "string" },
            slides: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  bullets: { type: "array", items: { type: "string" } },
                  notes: { type: "string" },
                },
                required: ["title", "bullets"], additionalProperties: false,
              },
            },
          }, required: ["title", "slides"], additionalProperties: false,
        },
      },
    });
    const { data: saved, error } = await supabase.from("presentations").insert({
      paper_id: data.paperId, user_id: userId, title: result.title, slides: result.slides,
    }).select("id,title,slides,paper_id,created_at").single();
    if (error) throw new Error(error.message);
    return saved;
  });

export const listPresentations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("presentations")
      .select("id,title,slides,paper_id,created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getPresentation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("presentations").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    return row;
  });

export const deletePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("presentations").delete().eq("id", data.id);
    return { ok: true };
  });

export const deleteFlashcard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("flashcards").delete().eq("id", data.id);
    return { ok: true };
  });