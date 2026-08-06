// Direct Google Gemini image generation (no Lovable AI Gateway).
import { geminiRequest } from "./ai.server";

export async function generateAIImage(prompt: string, model = "gemini-3.1-flash-image"): Promise<string> {
  const data = await geminiRequest(model, {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["IMAGE"] },
  });
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const inline = parts.find((p: any) => p?.inlineData?.data)?.inlineData;
  if (!inline?.data) throw new Error("No image returned by Gemini");
  return `data:${inline.mimeType || "image/png"};base64,${inline.data}`;
}
