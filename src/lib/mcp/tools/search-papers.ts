import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "search_papers",
  title: "Search papers",
  description: "Search the signed-in user's papers by title, abstract or summary text.",
  inputSchema: {
    query: z.string().trim().min(2).describe("Free-text search term."),
    limit: z.number().int().min(1).max(25).default(10),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const like = `%${query.replace(/[%,]/g, " ")}%`;
    const { data, error } = await supabase
      .from("papers")
      .select("id,title,authors,year,summary,abstract")
      .or(`title.ilike.${like},abstract.ilike.${like},summary.ilike.${like}`)
      .limit(limit ?? 10);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { results: data ?? [] },
    };
  },
});
