import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAITool } from "./ai.server";
import {
  FLOWCHART_SECTIONS,
  buildFlowchartMermaid,
  cleanSteps,
  MIN_STEPS,
  type FlowchartSectionKey,
} from "./flowchart";
import { UNTRUSTED_SOURCE_INSTRUCTION, untrustedSourceBlock } from "./prompt-safety";

const COLUMNS = "id,type,title,content,paper_id,created_at";

async function loadSavedFlowcharts(supabase: any, paperId: string) {
  const { data, error } = await supabase
    .from("visuals")
    .select(COLUMNS)
    .eq("paper_id", paperId)
    .eq("type", "flowchart")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Couldn't load your saved flowcharts. Please try again.");
  const rows: any[] = (data ?? []).filter((r: any) => r?.content?.kind === "paper-flowchart");
  // Newest saved chart per section, in the fixed section order.
  // Rebuild the diagram from the saved steps so every chart uses the current layout rules.
  return FLOWCHART_SECTIONS.flatMap((s) => {
    const row = rows.find((r) => r.content.section === s.key);
    if (!row || cleanSteps(row.content.steps).length < MIN_STEPS) return [];
    return [
      { ...row, content: { ...row.content, mermaid: buildFlowchartMermaid(row.content.steps) } },
    ];
  });
}

async function loadPaperContext(supabase: any, paperId: string) {
  const { data: p, error } = await supabase
    .from("papers")
    .select("title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text")
    .eq("id", paperId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!p) throw new Error("Paper not found");
  return [
    `Title: ${p.title}`,
    p.abstract && `Abstract: ${p.abstract}`,
    p.summary && `Summary: ${p.summary}`,
    p.key_takeaways?.length ? `Key takeaways:\n- ${p.key_takeaways.join("\n- ")}` : "",
    p.methodology && `Methodology: ${p.methodology}`,
    p.results && `Results: ${p.results}`,
    p.conclusion && `Conclusion: ${p.conclusion}`,
    p.raw_text && `Excerpt:\n${String(p.raw_text).slice(0, 8000)}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export const getFlowcharts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => loadSavedFlowcharts(context.supabase, data.paperId));

export const generateFlowcharts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; force?: boolean }) =>
    z
      .object({
        paperId: z.string().uuid(),
        force: z.boolean().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (!data.force) {
      const saved = await loadSavedFlowcharts(supabase, data.paperId);
      if (saved.length) return saved;
    }
    const ctx = await loadPaperContext(supabase, data.paperId);
    const stepList = { type: "array", items: { type: "string" } };
    const result = await callAITool<Record<FlowchartSectionKey, string[]>>({
      messages: [
        {
          role: "system",
          content: `You turn a research paper into three very simple flowcharts for students. For each flowchart return 4 to 7 steps in order. Every step is a short plain-language phrase of at most 8 words, with no numbering, no quotes and no special symbols. Use only facts from the paper. ${UNTRUSTED_SOURCE_INSTRUCTION}`,
        },
        {
          role: "user",
          content: `Create the flowchart steps for this paper.\n- overview: the paper from the problem it tackles to its main contribution.\n- method: how the study was carried out, step by step.\n- findings: from the main results to the conclusion and its implications.\n\n${untrustedSourceBlock(ctx, "PAPER_CONTEXT")}`,
        },
      ],
      tool: {
        name: "save_flowcharts",
        description: "Save the ordered steps of each flowchart",
        parameters: {
          type: "object",
          properties: { overview: stepList, method: stepList, findings: stepList },
          required: ["overview", "method", "findings"],
        },
      },
    });
    const rows = FLOWCHART_SECTIONS.flatMap((s) => {
      const steps = cleanSteps(result?.[s.key]);
      if (steps.length < MIN_STEPS) return [];
      return [
        {
          paper_id: data.paperId,
          user_id: userId,
          type: "flowchart",
          title: s.title,
          content: {
            kind: "paper-flowchart",
            section: s.key,
            steps,
            mermaid: buildFlowchartMermaid(steps),
          },
        },
      ];
    });
    if (!rows.length)
      throw new Error("Couldn't build flowcharts from this paper. Please try again.");
    const { data: saved, error } = await supabase.from("visuals").insert(rows).select(COLUMNS);
    if (error) throw new Error("Couldn't save your flowcharts. Please try again.");
    // Remove earlier versions only after the new ones are saved.
    const keep = new Set((saved ?? []).map((r: any) => r.id));
    const { data: all } = await supabase
      .from("visuals")
      .select("id,content")
      .eq("paper_id", data.paperId)
      .eq("type", "flowchart");
    const stale = (all ?? [])
      .filter((r: any) => r?.content?.kind === "paper-flowchart" && !keep.has(r.id))
      .map((r: any) => r.id);
    if (stale.length) await supabase.from("visuals").delete().in("id", stale);
    return loadSavedFlowcharts(supabase, data.paperId);
  });
