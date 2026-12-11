export const MAX_PAPER_BYTES = 50 * 1024 * 1024;

export function validatePaperFile(file: { name: string; size: number }): void {
  if (!/\.(pdf|docx)$/i.test(file.name)) throw new Error("Choose a PDF or DOCX file.");
  if (file.size === 0) throw new Error("The selected file is empty.");
  if (file.size > MAX_PAPER_BYTES) throw new Error("Choose a file no larger than 50MB.");
}

export function arxivPdfUrl(value: string): string {
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || url.hostname !== "arxiv.org" || url.port || url.username || url.password) {
    throw new Error("Use an HTTPS paper link from arxiv.org.");
  }
  const match = /^\/(?:abs|pdf)\/((?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})(?:v\d+)?)(?:\.pdf)?$/.exec(url.pathname);
  if (!match?.[1]) throw new Error("Use an arXiv abstract or PDF link for a research paper.");
  return `https://arxiv.org/pdf/${match[1]}`;
}