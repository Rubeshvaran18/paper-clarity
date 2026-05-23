import { extractText, getDocumentProxy } from "unpdf";

export async function extractPdfText(buffer: ArrayBuffer): Promise<{ text: string; pages: number }> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  const text = Array.isArray(result.text) ? result.text.join("\n\n") : result.text;
  return { text: text || "", pages: pdf.numPages };
}

export async function fetchArxivPdf(url: string): Promise<ArrayBuffer> {
  // Normalize arxiv abs URL to pdf URL
  let pdfUrl = url.trim();
  const m = pdfUrl.match(/arxiv\.org\/abs\/([\w.\-\/]+)/i);
  if (m) pdfUrl = `https://arxiv.org/pdf/${m[1]}.pdf`;
  const res = await fetch(pdfUrl, { headers: { "User-Agent": "Papertwin/1.0" } });
  if (!res.ok) throw new Error(`Failed to fetch PDF (${res.status})`);
  return res.arrayBuffer();
}