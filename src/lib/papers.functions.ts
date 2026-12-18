import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { extractPaperText, fetchArxivPdf } from "./pdf.server";
import { validatePaperFile, arxivPdfUrl } from "./upload-validation";
import { callAITool, callAIText } from "./ai.server";
import { UNTRUSTED_SOURCE_INSTRUCTION, untrustedSourceBlock } from "./prompt-safety";

const paperSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    authors: { type: "array", items: { type: "string" } },
    year: { type: "integer", nullable: true },
    journal: { type: "string", nullable: true },
    abstract: { type: "string" },
    summary: { type: "string", description: "200-400 word easy-to-read summary in markdown" },
    key_takeaways: {
      type: "array",
      items: { type: "string" },
      description: "5-8 bullet takeaways",
    },
    methodology: { type: "string" },
    results: { type: "string" },
    conclusion: { type: "string" },
    keywords: { type: "array", items: { type: "string" } },
    tags: { type: "array", items: { type: "string" }, description: "3-5 topic tags" },
  },
  required: [
    "title",
    "authors",
    "abstract",
    "summary",
    "key_takeaways",
    "methodology",
    "results",
    "conclusion",
    "keywords",
    "tags",
  ],
  additionalProperties: false,
} as const;

type ExtractedPaper = {
  title: string;
  authors: string[];
  year?: number | null;
  journal?: string | null;
  abstract: string;
  summary: string;
  key_takeaways: string[];
  methodology: string;
  results: string;
  conclusion: string;
  keywords: string[];
  tags: string[];
};

async function extractStructured(text: string, fallbackTitle?: string): Promise<ExtractedPaper> {
  const truncated = text.slice(0, 60000);
  const result = await callAITool<ExtractedPaper>({
    messages: [
      {
        role: "system",
        content: `You are an expert research analyst. Extract structured metadata and produce a clear, beginner-friendly summary from the provided research paper text. Be accurate; if information is missing, infer reasonably or leave empty arrays. Write in plain English. ${UNTRUSTED_SOURCE_INSTRUCTION}`,
      },
      {
        role: "user",
        content: `Title hint: ${fallbackTitle ?? "(unknown)"}\n\n${untrustedSourceBlock(truncated, "PAPER_TEXT")}`,
      },
    ],
    tool: {
      name: "save_paper",
      description: "Save structured paper metadata",
      parameters: paperSchema as any,
    },
  });
  return result;
}

async function runProcessing(opts: {
  supabase: any;
  userId: string;
  paperId: string;
  buffer: ArrayBuffer;
  fallbackTitle?: string;
  fileName?: string;
}) {
  const { supabase, paperId, userId, buffer, fallbackTitle, fileName } = opts;
  try {
    await supabase
      .from("papers")
      .update({ status: "processing", progress: 20 })
      .eq("id", paperId)
      .eq("user_id", userId);
    const { text, pages } = await extractPaperText(buffer, fileName ?? "paper.pdf");
    if (!text || text.length < 100)
      throw new Error(
        "Could not extract enough text from this paper. Scanned PDFs need OCR first.",
      );
    await supabase
      .from("papers")
      .update({ progress: 55, pages, raw_text: text.slice(0, 200000) })
      .eq("id", paperId)
      .eq("user_id", userId);
    const data = await extractStructured(text, fallbackTitle);
    const { error: saveError } = await supabase
      .from("papers")
      .update({
        status: "processed",
        progress: 100,
        title: data.title || fallbackTitle || "Untitled Paper",
        authors: data.authors ?? [],
        year: data.year ?? null,
        journal: data.journal ?? null,
        abstract: data.abstract ?? null,
        summary: data.summary ?? null,
        key_takeaways: data.key_takeaways ?? [],
        methodology: data.methodology ?? null,
        results: data.results ?? null,
        conclusion: data.conclusion ?? null,
        keywords: data.keywords ?? [],
        tags: data.tags ?? [],
        updated_at: new Date().toISOString(),
      })
      .eq("id", paperId)
      .eq("user_id", userId);
    if (saveError) throw new Error(saveError.message);
    return { ok: true };
  } catch (e: any) {
    await supabase
      .from("papers")
      .update({ status: "error", error: e?.message ?? "Processing failed" })
      .eq("id", paperId)
      .eq("user_id", userId);
    throw e;
  }
}

export const listPapers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("papers")
      .select(
        "id,title,authors,year,journal,tags,status,progress,pages,created_at,updated_at,summary",
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getPaper = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: paper, error } = await context.supabase
      .from("papers")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!paper) throw new Error("Paper not found");
    return paper;
  });

export const deletePaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: paper } = await context.supabase
      .from("papers")
      .select("file_path")
      .eq("id", data.id)
      .maybeSingle();
    if (paper?.file_path) {
      const { error } = await context.supabase.storage.from("papers").remove([paper.file_path]);
      if (error) throw new Error(error.message);
    }
    const { error } = await context.supabase.from("papers").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const processUploadedPaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { filePath: string; fileName: string }) =>
    z
      .object({
        filePath: z.string().min(1).max(500),
        fileName: z.string().min(1).max(255),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    validatePaperFile({ name: data.fileName, size: 1 });
    const { data: ins, error: insErr } = await supabase
      .from("papers")
      .insert({
        user_id: userId,
        title: data.fileName.replace(/\.[^.]+$/, ""),
        file_path: data.filePath,
        status: "processing",
        progress: 10,
      })
      .select("id")
      .single();
    if (insErr) throw new Error(insErr.message);
    const paperId = ins.id;
    try {
      const { data: file, error: dlErr } = await supabase.storage
        .from("papers")
        .download(data.filePath);
      if (dlErr || !file) throw new Error(`Download failed: ${dlErr?.message ?? "File not found"}`);
      validatePaperFile({ name: data.fileName, size: file.size });
      const buffer = await file.arrayBuffer();
      await runProcessing({
        supabase,
        userId,
        paperId,
        buffer,
        fileName: data.fileName,
        fallbackTitle: data.fileName.replace(/\.[^.]+$/, ""),
      });
    } catch (error) {
      await supabase
        .from("papers")
        .update({
          status: "error",
          error: error instanceof Error ? error.message : "Processing failed",
        })
        .eq("id", paperId);
      throw error;
    }
    return { id: paperId };
  });

export const processArxivPaper = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { url: string }) => z.object({ url: z.string().url().max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    arxivPdfUrl(data.url);
    const { data: ins, error: insErr } = await supabase
      .from("papers")
      .insert({
        user_id: userId,
        title: "arXiv paper",
        source_url: data.url,
        status: "processing",
        progress: 5,
      })
      .select("id")
      .single();
    if (insErr) throw new Error(insErr.message);
    const paperId = ins.id;
    try {
      const buffer = await fetchArxivPdf(data.url);
      await runProcessing({ supabase, userId, paperId, buffer, fallbackTitle: "arXiv paper" });
    } catch (error) {
      await supabase
        .from("papers")
        .update({
          status: "error",
          error: error instanceof Error ? error.message : "Import failed",
        })
        .eq("id", paperId);
      throw error;
    }
    return { id: paperId };
  });

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const [papers, visuals, presentations] = await Promise.all([
      sb.from("papers").select("id,created_at,status", { count: "exact" }),
      sb.from("visuals").select("id,type,created_at", { count: "exact" }),
      sb.from("presentations").select("id,created_at", { count: "exact" }),
    ]);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      return { name: days[d.getDay()], date: d.toISOString().slice(0, 10), papers: 0, insights: 0 };
    });
    (papers.data ?? []).forEach((p: any) => {
      const d = p.created_at?.slice(0, 10);
      const slot = week.find((w) => w.date === d);
      if (slot) slot.papers++;
    });
    const insightsRaw = [...(visuals.data ?? []), ...(presentations.data ?? [])];
    insightsRaw.forEach((r: any) => {
      const d = r.created_at?.slice(0, 10);
      const slot = week.find((w) => w.date === d);
      if (slot) slot.insights++;
    });
    const visualCounts: Record<string, number> = {};
    (visuals.data ?? []).forEach((v: any) => {
      visualCounts[v.type] = (visualCounts[v.type] ?? 0) + 1;
    });
    return {
      counts: {
        papers: papers.count ?? 0,
        visuals: visuals.count ?? 0,
        presentations: presentations.count ?? 0,
      },
      week,
      visualBreakdown: Object.entries(visualCounts).map(([name, value]) => ({ name, value })),
    };
  });

export const getLatestPaper = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("papers")
      .select("id,title,status,authors,year,created_at")
      .eq("status", "processed")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? null;
  });
