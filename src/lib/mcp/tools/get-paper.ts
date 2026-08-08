import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_paper",
  title: "Get paper analysis",
  description:
    "Get one paper's full analysis: abstract, summary, methodology, results, conclusion, key takeaways and keywords.",
  inputSchema: { paper_id: z.string().uuid().describe("The paper's id from list_papers.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ paper_id }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("papers")
      .select(
        "id,title,authors,year,journal,status,abstract,summary,methodology,results,conclusion,key_takeaways,keywords,tags,pages,source_url,created_at",
      )
      .eq("id", paper_id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Paper not found." }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { paper: data },
    };
  },
});
