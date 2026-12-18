import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAIText } from "./ai.server";
import { UNTRUSTED_SOURCE_INSTRUCTION, untrustedSourceBlock } from "./prompt-safety";

async function loadPaperContext(supabase: any, paperId: string) {
  const { data, error } = await supabase
    .from("papers")
    .select(
      "title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text, authors, year, journal, keywords",
    )
    .eq("id", paperId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Paper not found");
  return {
    meta: data,
    text: [
      `Title: ${data.title}`,
      data.authors?.length ? `Authors: ${data.authors.join(", ")}` : "",
      data.year ? `Year: ${data.year}` : "",
      data.journal ? `Journal: ${data.journal}` : "",
      data.abstract && `Abstract: ${data.abstract}`,
      data.summary && `Summary: ${data.summary}`,
      data.key_takeaways?.length ? `Key takeaways:\n- ${data.key_takeaways.join("\n- ")}` : "",
      data.methodology && `Methodology: ${data.methodology}`,
      data.results && `Results: ${data.results}`,
      data.conclusion && `Conclusion: ${data.conclusion}`,
      data.keywords?.length ? `Keywords: ${data.keywords.join(", ")}` : "",
      data.raw_text && `Excerpt:\n${String(data.raw_text).slice(0, 18000)}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}

const DOC_TYPES = [
  "literature_review",
  "thesis_chapter",
  "dissertation_report",
  "mini_project_report",
  "seminar_report",
  "project_synopsis",
  "research_proposal",
  "conference_report",
  "viva_qa",
  "journal_review",
  "technical_report",
] as const;

const DOC_SPECS: Record<string, { label: string; sections: string; extra?: string }> = {
  literature_review: {
    label: "Literature Review",
    sections:
      "Title, Abstract, Introduction, Scope & Objectives, Thematic Review of Related Work, Comparative Analysis (with a markdown table), Research Gaps, Conclusion, References",
  },
  thesis_chapter: {
    label: "Thesis Chapter",
    sections:
      "Chapter Title, Introduction, Background, Problem Statement, Objectives, Methodology, Implementation, Results and Discussion, Summary, References",
  },
  dissertation_report: {
    label: "Dissertation Report",
    sections:
      "Title Page, Abstract, Acknowledgements, Table of Contents, Introduction, Literature Review, Problem Statement, Objectives, Methodology, Materials, Experimental Setup, Results, Discussion, Conclusion, Future Scope, References, Appendices",
  },
  mini_project_report: {
    label: "Mini Project Report",
    sections:
      "Title, Abstract, Introduction, Objectives, Literature Survey, Methodology, System Design, Implementation, Results, Conclusion, Future Enhancements, References",
  },
  seminar_report: {
    label: "Seminar Report",
    sections:
      "Title, Abstract, Introduction, Background, Key Concepts, Methodology / Approach, Applications, Advantages and Limitations, Conclusion, References",
  },
  project_synopsis: {
    label: "Project Synopsis",
    sections:
      "Title, Abstract, Problem Statement, Objectives, Proposed Methodology, Expected Outcomes, Tools & Technologies, Timeline (as a table), References",
  },
  research_proposal: {
    label: "Research Proposal",
    sections:
      "Title, Abstract, Introduction & Background, Problem Statement, Research Questions, Objectives, Literature Review, Proposed Methodology, Expected Outcomes & Significance, Timeline, References",
  },
  conference_report: {
    label: "Conference Report",
    sections:
      "Title, Abstract, Introduction, Related Work, Methodology, Experimental Setup, Results, Discussion, Conclusion, References",
  },
  viva_qa: {
    label: "Viva Questions & Answers",
    sections:
      "Title, Introduction, then a numbered list of 15-25 likely viva questions grouped by theme (Concepts, Methodology, Results, Applications, Critical Thinking). For each question provide a concise, technically accurate answer under it.",
    extra:
      "Format each Q as '### Q<number>. <question>' followed by an 'Answer:' paragraph. Do not include references.",
  },
  journal_review: {
    label: "Journal Review",
    sections:
      "Title, Summary of the Paper, Strengths, Weaknesses, Methodological Assessment, Novelty & Contribution, Clarity & Presentation, Suggested Improvements, Overall Recommendation (Accept / Minor Revision / Major Revision / Reject), References",
  },
  technical_report: {
    label: "Technical Report",
    sections:
      "Title, Executive Summary, Introduction, Background, System / Method Description, Implementation Details, Experimental Setup, Results & Analysis (include a results table), Discussion, Conclusion, References, Appendix",
  },
};

const LENGTH_HINT: Record<string, string> = {
  short: "Concise. Aim for roughly 900-1400 words total.",
  medium: "Balanced. Aim for roughly 1800-2500 words total.",
  detailed:
    "Comprehensive. Aim for roughly 3500-5000 words total with substantive paragraphs per section.",
};

const STYLE_HINT: Record<string, string> = {
  academic: "Formal academic prose, third person, hedged claims, citations woven in.",
  technical: "Technical and precise, engineering register, quantitative where possible.",
  formal: "Professional, formal, neutral tone suitable for institutional submission.",
};

const CITATION_HINT: Record<string, string> = {
  apa: "APA 7th edition (Author, Year) in-text and a References section formatted in APA.",
  ieee: "IEEE numeric citations [1], [2] in-text, with a numbered References section in IEEE format.",
  mla: "MLA in-text (Author page) and a Works Cited section in MLA format.",
  chicago: "Chicago author-date in-text and a References section in Chicago style.",
  vancouver: "Vancouver numeric citations (1), (2) in-text with a numbered References list.",
};

export const generateThesisDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: {
      paperId: string;
      docType: (typeof DOC_TYPES)[number];
      length?: "short" | "medium" | "detailed";
      style?: "academic" | "technical" | "formal";
      citation?: "apa" | "ieee" | "mla" | "chicago" | "vancouver";
      language?: string;
      sectionOnly?: string;
      previousMarkdown?: string;
    }) =>
      z
        .object({
          paperId: z.string().uuid(),
          docType: z.enum(DOC_TYPES),
          length: z.enum(["short", "medium", "detailed"]).optional(),
          style: z.enum(["academic", "technical", "formal"]).optional(),
          citation: z.enum(["apa", "ieee", "mla", "chicago", "vancouver"]).optional(),
          language: z.string().max(40).optional(),
          sectionOnly: z.string().max(120).optional(),
          previousMarkdown: z.string().max(80000).optional(),
        })
        .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { text, meta } = await loadPaperContext(supabase, data.paperId);
    const spec = DOC_SPECS[data.docType];
    const length = data.length ?? "medium";
    const style = data.style ?? "academic";
    const citation = data.citation ?? "apa";
    const language = data.language ?? "English";

    const baseSystem = `You are an academic writing assistant. You produce well-structured, original, plagiarism-free ${spec.label} documents strictly grounded in the provided research paper. Do not fabricate facts that are not supported by the paper. Write in ${language}. ${STYLE_HINT[style]} Use ${CITATION_HINT[citation]} Output GitHub-flavored Markdown only. Use # for the document title, ## for major sections, ### for subsections. Use markdown tables where appropriate. Do not wrap the output in code fences. Do not include commentary before or after the document. ${UNTRUSTED_SOURCE_INSTRUCTION}`;

    let userPrompt: string;
    if (data.sectionOnly) {
      userPrompt = `Regenerate ONLY the section titled "${data.sectionOnly}" of the following ${spec.label}. Keep the same heading level and style. Return only the regenerated section markdown (heading + body), nothing else.\n\nExisting document:\n\n${data.previousMarkdown ?? ""}\n\n${untrustedSourceBlock(text, "PAPER_CONTEXT")}`;
    } else {
      userPrompt = `Generate a complete ${spec.label} based ONLY on this research paper.\n\nRequired sections (in order): ${spec.sections}.\n${spec.extra ?? ""}\n${LENGTH_HINT[length]}\n\n${untrustedSourceBlock(text, "PAPER_CONTEXT")}`;
    }

    const markdown = await callAIText(
      [
        { role: "system", content: baseSystem },
        { role: "user", content: userPrompt },
      ],
      "google/gemini-2.5-flash",
    );

    const finalMd = markdown.trim();
    // Persist full-document generations so they survive navigation.
    if (!data.sectionOnly) {
      const { error } = await supabase.from("theses").upsert(
        {
          user_id: userId,
          paper_id: data.paperId,
          doc_type: data.docType,
          label: spec.label,
          markdown: finalMd,
          length,
          style,
          citation,
          language,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,paper_id,doc_type" },
      );
      if (error) throw new Error(error.message);
    }
    return {
      markdown: finalMd,
      docType: data.docType,
      label: spec.label,
      paperTitle: (meta as any).title as string,
    };
  });

export const listThesisDocTypes = () =>
  Object.entries(DOC_SPECS).map(([id, s]) => ({ id, label: s.label }));

export const getThesisForPaper = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; docType: string }) =>
    z.object({ paperId: z.string().uuid(), docType: z.enum(DOC_TYPES) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("theses")
      .select("markdown,label,doc_type,length,style,citation,language,updated_at")
      .eq("paper_id", data.paperId)
      .eq("doc_type", data.docType)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row ?? null;
  });

export const saveThesisMarkdown = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; docType: string; markdown: string }) =>
    z
      .object({
        paperId: z.string().uuid(),
        docType: z.enum(DOC_TYPES),
        markdown: z.string().max(200000),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const spec = DOC_SPECS[data.docType];
    const { error } = await context.supabase.from("theses").upsert(
      {
        user_id: context.userId,
        paper_id: data.paperId,
        doc_type: data.docType,
        label: spec.label,
        markdown: data.markdown,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,paper_id,doc_type" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });
