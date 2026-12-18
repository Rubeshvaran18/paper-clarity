import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { callAIText, type AIMessage } from "./ai.server";
import { UNTRUSTED_SOURCE_INSTRUCTION, untrustedSourceBlock } from "./prompt-safety";

export const listChat = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("paper_chats")
      .select("id,role,content,created_at")
      .eq("paper_id", data.paperId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const sendChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string; message: string }) =>
    z
      .object({
        paperId: z.string().uuid(),
        message: z.string().min(1).max(4000),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: paper, error: pErr } = await supabase
      .from("papers")
      .select("title, summary, abstract, key_takeaways, methodology, results, conclusion, raw_text")
      .eq("id", data.paperId)
      .maybeSingle();
    if (pErr) throw new Error(pErr.message);
    if (!paper) throw new Error("Paper not found");

    const { data: recentHistory, error: historyError } = await supabase
      .from("paper_chats")
      .select("role, content")
      .eq("paper_id", data.paperId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (historyError) throw new Error(historyError.message);
    const history = [...(recentHistory ?? [])].reverse();

    const { error: messageError } = await supabase
      .from("paper_chats")
      .insert({ paper_id: data.paperId, user_id: userId, role: "user", content: data.message });
    if (messageError) throw new Error(messageError.message);

    const context_text = [
      `Title: ${paper.title}`,
      paper.abstract && `Abstract: ${paper.abstract}`,
      paper.summary && `Summary: ${paper.summary}`,
      paper.key_takeaways?.length ? `Key takeaways:\n- ${paper.key_takeaways.join("\n- ")}` : "",
      paper.methodology && `Methodology: ${paper.methodology}`,
      paper.results && `Results: ${paper.results}`,
      paper.conclusion && `Conclusion: ${paper.conclusion}`,
      paper.raw_text && `Excerpt:\n${String(paper.raw_text).slice(0, 12000)}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const messages: AIMessage[] = [
      {
        role: "system",
        content: `You are an expert research assistant helping a user understand the following paper. Answer clearly, use markdown, cite specific parts when possible. Stay grounded in the paper. ${UNTRUSTED_SOURCE_INSTRUCTION}`,
      },
      ...(history ?? []).map((h: any) => ({ role: h.role as any, content: h.content })),
      {
        role: "user",
        content: `${untrustedSourceBlock(context_text, "PAPER_CONTEXT")}\n\nUser request:\n${data.message}`,
      },
    ];
    const reply = await callAIText(messages);
    if (!reply) throw new Error("Gemini returned an empty reply. Please try again.");
    const { data: saved, error: replyError } = await supabase
      .from("paper_chats")
      .insert({ paper_id: data.paperId, user_id: userId, role: "assistant", content: reply })
      .select("id,role,content,created_at")
      .single();
    if (replyError) throw new Error(replyError.message);
    return saved;
  });

export const clearChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paperId: string }) => z.object({ paperId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("paper_chats")
      .delete()
      .eq("paper_id", data.paperId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
