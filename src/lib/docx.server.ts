import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";

export async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const document = zip.file("word/document.xml");
  if (!document) throw new Error("This is not a valid DOCX document.");
  const xml = await document.async("string");
  if (xml.length > 10 * 1024 * 1024) throw new Error("The DOCX document content is too large to process.");
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error("Unsupported DOCX document content.");
  const tree: unknown = new XMLParser({ preserveOrder: true, ignoreAttributes: true, parseTagValue: false }).parse(xml);
  function collect(node: unknown): string {
    if (Array.isArray(node)) return node.map(collect).join("");
    if (!node || typeof node !== "object") return "";
    return Object.entries(node).map(([key, value]) => {
      if (key === "#text") return typeof value === "string" ? value : String(value ?? "");
      if (key === "w:tab") return "\t";
      if (key === "w:br") return "\n";
      const text = collect(value);
      return key === "w:p" ? `${text}\n` : text;
    }).join("");
  }
  return collect(tree).trim();
}