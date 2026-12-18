import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAIText } from "./ai.server";
import { extractFiguresFromText } from "./figure-extraction";
import { UNTRUSTED_SOURCE_INSTRUCTION, untrustedSourceBlock } from "./prompt-safety";
export type { ExtractedFigure } from "./figure-extraction";

async function loadPaper(supabase: any, paperId: string) {
  const { data, error } = await supabase
    .from("papers")
    .select(
      "id, title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text, authors, year, keywords",
    )
    .eq("id", paperId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Paper not found");
  return data;
}

// ============ FIGURE EXTRACTION ============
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
  .inputValidator(
    (d: {
      paperId: string;
      figure: { kind: string; number: string | null; caption: string; context: string };
    }) =>
      z
        .object({
          paperId: z.string().uuid(),
          figure: z.object({
            kind: z.string().max(20),
            number: z.string().max(10).nullable(),
            caption: z.string().max(600),
            context: z.string().max(4000),
          }),
        })
        .parse(d),
  )
  .handler(async ({ data, context }) => {
    const paper = await loadPaper(context.supabase, data.paperId);
    const { figure } = data;
    const kindGuidance: Record<string, string> = {
      graph:
        "Explain the axes (what each represents and units), the trends and patterns shown, notable observations, and what conclusion the authors draw from it.",
      figure:
        "Explain what the figure shows visually, what scientific concept it illustrates, and why the authors include it.",
      table:
        "Summarize the important values and comparisons, highlight the biggest differences, and state what conclusion is supported.",
      image: "Describe what is visible, what scientific concept it depicts, and its relevance.",
    };
    const guidance = kindGuidance[figure.kind] ?? kindGuidance.figure;
    const text = await callAIText([
      {
        role: "system",
        content: `You are a research tutor who explains figures from academic papers in clear, simple language for students. Be accurate and concise. Return well-structured Markdown with short sections: **What it shows**, **Key observations**, **Why it matters**. ${guidance} ${UNTRUSTED_SOURCE_INSTRUCTION}`,
      },
      {
        role: "user",
        content: `Briefly summarize this ${figure.kind} for a non-expert reader.\n\n${untrustedSourceBlock(`Paper title: ${paper.title}\n\nCaption: ${figure.caption}\n\nSurrounding context:\n${figure.context}`, "FIGURE_CONTEXT")}`,
      },
    ]);
    return { explanation: text };
  });
