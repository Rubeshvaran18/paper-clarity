import { extractText, getDocumentProxy } from "unpdf";
import { arxivPdfUrl, MAX_PAPER_BYTES } from "./upload-validation";

export async function extractPdfText(buffer: ArrayBuffer): Promise<{ text: string; pages: number }> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  const text = Array.isArray(result.text) ? result.text.join("\n\n") : result.text;
  return { text: text || "", pages: pdf.numPages };
}

export async function fetchArxivPdf(url: string): Promise<ArrayBuffer> {
  const pdfUrl = arxivPdfUrl(url);
  const res = await fetch(pdfUrl, { redirect: "manual", headers: { "User-Agent": "Papertwin/1.0" } });
  if (!res.ok) throw new Error(`Failed to fetch PDF (${res.status})`);
  const buffer = await res.arrayBuffer();
  if (buffer.byteLength > MAX_PAPER_BYTES) throw new Error("Choose a file no larger than 50MB.");
  return buffer;
}

export async function extractPaperText(buffer: ArrayBuffer, filename: string) {
  if (!/\.docx$/i.test(filename)) return extractPdfText(buffer);
  const { extractDocxText } = await import("./docx.server");
  return { text: await extractDocxText(buffer), pages: null };
}