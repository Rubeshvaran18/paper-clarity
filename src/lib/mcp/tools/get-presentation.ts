import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_presentation",
  title: "Get paper presentation",
  description: "Get the generated slide deck (title + slides) for one of the user's papers.",
  inputSchema: { paper_id: z.string().uuid().describe("The paper's id from list_papers.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ paper_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("presentations")
      .select("id,paper_id,title,slides,created_at")
      .eq("paper_id", paper_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data)
      return {
        content: [{ type: "text", text: "No presentation generated for this paper yet." }],
        isError: true,
      };
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { presentation: data },
    };
  },
});
