const IMAGE_URL = "https://ai.gateway.lovable.dev/v1/images/generations";

export async function generateAIImage(prompt: string, model = "google/gemini-3-pro-image"): Promise<string> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("LOVABLE_API_KEY missing");
  const body = model.startsWith("google/")
    ? { model, messages: [{ role: "user", content: prompt }], modalities: ["image", "text"] }
    : { model, prompt, size: "1024x1024", n: 1 };
  const res = await fetch(IMAGE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    throw new Error(`Image gen failed ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error("No image returned");
  return `data:image/png;base64,${b64}`;
}