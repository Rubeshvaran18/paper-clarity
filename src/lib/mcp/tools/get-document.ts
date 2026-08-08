import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_document",
  title: "Get generated document",
  description: "Get the full Markdown of one generated document from the Auto Thesis Generator.",
  inputSchema: { document_id: z.string().uuid().describe("Document id from list_documents.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ document_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("theses")
      .select("id,paper_id,doc_type,label,markdown,updated_at")
      .eq("id", document_id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Document not found." }], isError: true };
    return {
      content: [{ type: "text", text: data.markdown }],
      structuredContent: { document: data },
    };
  },
});
