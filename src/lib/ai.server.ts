const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

export type AIMessage = { role: "system" | "user" | "assistant"; content: string };

export async function callAI(opts: {
  messages: AIMessage[];
  model?: string;
  tools?: any[];
  tool_choice?: any;
  response_format?: any;
}) {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("LOVABLE_API_KEY missing");
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: opts.model ?? "google/gemini-2.5-flash",
      messages: opts.messages,
      ...(opts.tools ? { tools: opts.tools, tool_choice: opts.tool_choice } : {}),
      ...(opts.response_format ? { response_format: opts.response_format } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) throw new Error("AI rate limit reached. Please try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export async function callAIText(messages: AIMessage[], model?: string): Promise<string> {
  const data = await callAI({ messages, model });
  return data.choices?.[0]?.message?.content ?? "";
}

export async function callAITool<T>(opts: {
  messages: AIMessage[];
  tool: { name: string; description: string; parameters: any };
  model?: string;
}): Promise<T> {
  const data = await callAI({
    messages: opts.messages,
    model: opts.model,
    tools: [{ type: "function", function: opts.tool }],
    tool_choice: { type: "function", function: { name: opts.tool.name } },
  });
  const args = data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) throw new Error("AI returned no structured output");
  return JSON.parse(args) as T;
}