// Pure, browser-safe flowchart building. The model only supplies step text;
// Mermaid source is always assembled here so untrusted labels cannot break or
// inject diagram syntax.
export const FLOWCHART_SECTIONS = [
  { key: "overview", title: "Research overview" },
  { key: "method", title: "Methodology" },
  { key: "findings", title: "Findings and conclusion" },
] as const;

export type FlowchartSectionKey = (typeof FLOWCHART_SECTIONS)[number]["key"];

export const MIN_STEPS = 2;
export const MAX_STEPS = 8;
const MAX_LABEL = 70;

export function cleanStepLabel(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const text = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}\s.,:%/()+\-–']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= MAX_LABEL) return text;
  return `${text.slice(0, MAX_LABEL - 1).trimEnd()}…`;
}

export function cleanSteps(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(cleanStepLabel).filter(Boolean).slice(0, MAX_STEPS);
}

/** Builds a simple top-to-bottom flowchart: one box per step, joined by arrows. */
export function buildFlowchartMermaid(rawSteps: unknown): string {
  const steps = cleanSteps(rawSteps);
  if (steps.length < MIN_STEPS) throw new Error("A flowchart needs at least two steps.");
  const last = steps.length - 1;
  const nodes = steps.map((step, i) => {
    const label = `"${step}"`;
    return i === 0 || i === last ? `  s${i}([${label}])` : `  s${i}[${label}]`;
  });
  const links = steps.slice(1).map((_, i) => `  s${i} --> s${i + 1}`);
  return ["flowchart TD", ...nodes, ...links].join("\n");
}
