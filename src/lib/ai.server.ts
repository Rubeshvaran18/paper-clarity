// Direct Google Gemini API integration (no Lovable AI Gateway).
// Requires env var GEMINI_API_KEY (set it in Vercel project settings too).
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export type AIMessage = { role: "system" | "user" | "assistant"; content: string };

const DEFAULT_MODEL = "gemini-3.6-flash";
const MODEL_ALIASES: Record<string, string> = {
  "gemini-2.5-flash": "gemini-3.6-flash",
  "gemini-2.5-flash-lite": "gemini-3.5-flash-lite",
  "gemini-2.5-pro": "gemini-3.1-pro-preview",
  "gemini-2.5-flash-image": "gemini-3.1-flash-image",
};

function normalizeModel(model?: string) {
  if (!model) return DEFAULT_MODEL;
  const id = model.replace(/^google\//, "");
  return MODEL_ALIASES[id] ?? id;
}

function getKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing. Add it to your environment variables.");
  return key;
}

function toGeminiContents(messages: AIMessage[]) {
  const systemParts = messages.filter((m) => m.role === "system").map((m) => ({ text: m.content }));
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  return {
    contents: contents.length ? contents : [{ role: "user", parts: [{ text: " " }] }],
    ...(systemParts.length ? { systemInstruction: { parts: systemParts } } : {}),
  };
}

// Gemini's function-declaration schema dialect rejects some JSON Schema keywords.
function cleanSchema(schema: any): any {
  if (Array.isArray(schema)) return schema.map(cleanSchema);
  if (!schema || typeof schema !== "object") return schema;
  const out: any = {};
  for (const [k, v] of Object.entries(schema)) {
    if (["additionalProperties", "$schema", "default", "examples", "title", "minLength", "maxLength", "minimum", "maximum", "pattern", "format"].includes(k)) continue;
    out[k] = k === "properties"
      ? Object.fromEntries(Object.entries(v as any).map(([pk, pv]) => [pk, cleanSchema(pv)]))
      : cleanSchema(v as any);
  }
  return out;
}

// Models to try in order when the primary one is rate limited.
const FALLBACKS: Record<string, string[]> = {
  "gemini-3.1-pro-preview": ["gemini-3.6-flash", "gemini-3.5-flash-lite"],
  "gemini-3.6-flash": ["gemini-3.5-flash-lite"],
  // Image models: fall back across the available image-capable models.
  "gemini-3.1-flash-image": ["gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"],
  "gemini-3-pro-image": ["gemini-3.1-flash-image", "gemini-2.5-flash-image"],
  "gemini-3.1-flash-lite-image": ["gemini-2.5-flash-image"],
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function rawGeminiRequest(model: string, body: any) {
  const res = await fetch(`${BASE}/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": getKey(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    const err: any = new Error(`Gemini error ${res.status}: ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function geminiRequest(model: string, body: any) {
  const primary = normalizeModel(model);
  const candidates = [primary, ...(FALLBACKS[primary] ?? [])];
  let lastStatus = 0;

  for (const candidate of candidates) {
    // Retry the same model a couple of times before falling back.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await rawGeminiRequest(candidate, body);
      } catch (e: any) {
        lastStatus = e?.status ?? 0;
        if (lastStatus === 401 || lastStatus === 403) {
          throw new Error("Gemini API key is invalid or lacks access.");
        }
        if (lastStatus === 429 || lastStatus >= 500) {
          if (attempt < 2) await sleep(1500 * (attempt + 1));
          continue;
        }
        throw e;
      }
    }
  }
  if (lastStatus === 429) {
    throw new Error("Gemini quota exhausted on all available models. Please wait a minute and try again, or enable billing on your Google AI account.");
  }
  throw new Error(`Gemini request failed (status ${lastStatus}).`);
}

export async function callAIText(messages: AIMessage[], model?: string): Promise<string> {
  const data = await geminiRequest(normalizeModel(model), toGeminiContents(messages));
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  return parts.map((p: any) => p?.text ?? "").join("").trim();
}

export async function callAITool<T>(opts: {
  messages: AIMessage[];
  tool: { name: string; description: string; parameters: any };
  model?: string;
}): Promise<T> {
  const data = await geminiRequest(normalizeModel(opts.model), {
    ...toGeminiContents(opts.messages),
    tools: [{
      functionDeclarations: [{
        name: opts.tool.name,
        description: opts.tool.description,
        parameters: cleanSchema(opts.tool.parameters),
      }],
    }],
    toolConfig: { functionCallingConfig: { mode: "ANY", allowedFunctionNames: [opts.tool.name] } },
  });
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const call = parts.find((p: any) => p?.functionCall)?.functionCall;
  if (call?.args) return call.args as T;
  // Fallback: some responses come back as JSON text.
  const text = parts.map((p: any) => p?.text ?? "").join("").trim();
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try { return JSON.parse(match[0]) as T; } catch { /* ignore */ }
  }
  throw new Error("Gemini returned no structured output");
}
