import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { marked } from "marked";
import { Loader2, Sparkles, Download, FileDown, RefreshCw, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useSelectedPaper } from "@/components/app/PaperSelection";
import { generateThesisDoc, getThesisForPaper, saveThesisMarkdown } from "@/lib/thesis.functions";

export const Route = createFileRoute("/app/thesis")({ head: () => ({ meta: [{ title: "Auto Thesis Generator | Papertwin" }, { name: "description", content: "Generate, edit and export academic documents from your selected research paper." }, { property: "og:title", content: "Auto Thesis Generator | Papertwin" }, { property: "og:description", content: "Generate, edit and export academic documents from your selected research paper." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }), component: ThesisPage });

const DOC_TYPES: { id: any; label: string; blurb: string }[] = [
  { id: "literature_review", label: "Literature Review", blurb: "Thematic review with gaps & comparison." },
  { id: "thesis_chapter", label: "Thesis Chapter", blurb: "Chapter-ready structure with methodology." },
  { id: "dissertation_report", label: "Dissertation Report", blurb: "Full dissertation with appendices." },
  { id: "mini_project_report", label: "Mini Project Report", blurb: "Compact project report format." },
  { id: "seminar_report", label: "Seminar Report", blurb: "Seminar-style overview and applications." },
  { id: "project_synopsis", label: "Project Synopsis", blurb: "Objectives, methodology and timeline." },
  { id: "research_proposal", label: "Research Proposal", blurb: "Proposal with questions and outcomes." },
  { id: "conference_report", label: "Conference Report", blurb: "IMRaD-style conference paper." },
  { id: "viva_qa", label: "Viva Q&A", blurb: "15–25 viva questions with answers." },
  { id: "journal_review", label: "Journal Review", blurb: "Reviewer-style critique with verdict." },
  { id: "technical_report", label: "Technical Report", blurb: "Executive technical writeup." },
];

function ThesisPage() {
  const genFn = useServerFn(generateThesisDoc);
  const getSavedFn = useServerFn(getThesisForPaper);
  const saveFn = useServerFn(saveThesisMarkdown);
  const qc = useQueryClient();
  const { paper, isLoading: papersLoading } = useSelectedPaper();
  const paperId = paper?.id;

  const [docType, setDocType] = useState<string>("literature_review");
  const [length, setLength] = useState<"short" | "medium" | "detailed">("medium");
  const [style, setStyle] = useState<"academic" | "technical" | "formal">("academic");
  const [citation, setCitation] = useState<"apa" | "ieee" | "mla" | "chicago" | "vancouver">("apa");
  const [language, setLanguage] = useState("English");
  const [markdown, setMarkdown] = useState("");
  const [label, setLabel] = useState("");

  // Load cached thesis for the current paper + doc type.
  const savedQ = useQuery({
    queryKey: ["thesis", paperId, docType],
    queryFn: () => {
      if (!paperId) throw new Error("Select a paper first");
      return getSavedFn({ data: { paperId, docType: docType as any } });
    },
    enabled: !!paperId,
  });
  useEffect(() => {
    if (savedQ.data) {
      setMarkdown(savedQ.data.markdown ?? "");
      setLabel(savedQ.data.label ?? "");
      if (savedQ.data.length) setLength(savedQ.data.length as any);
      if (savedQ.data.style) setStyle(savedQ.data.style as any);
      if (savedQ.data.citation) setCitation(savedQ.data.citation as any);
      if (savedQ.data.language) setLanguage(savedQ.data.language);
    } else if (savedQ.isFetched) {
      setMarkdown("");
      setLabel("");
    }
  }, [savedQ.data, savedQ.isFetched, docType]);

  const gen = useMutation({
    mutationFn: (vars: { sectionOnly?: string }) => {
      if (!paperId) throw new Error("Select a paper first");
      return genFn({
      data: {
        paperId, docType: docType as any, length, style, citation, language,
        sectionOnly: vars.sectionOnly, previousMarkdown: vars.sectionOnly ? markdown : undefined,
      },
    });
    },
    onSuccess: (res: any, vars) => {
      if (vars.sectionOnly && markdown) {
        // Replace the matching section in the existing markdown
        const rx = new RegExp(`(^|\\n)#{2,3}\\s*${escapeRe(vars.sectionOnly)}[\\s\\S]*?(?=\\n#{1,3}\\s|$)`, "i");
        setMarkdown((prev) => {
          const next = prev.replace(rx, `\n${res.markdown.trim()}\n`);
          if (paperId) saveFn({ data: { paperId, docType: docType as any, markdown: next } }).catch(() => {});
          return next;
        });
        toast.success("Section regenerated");
      } else {
        setMarkdown(res.markdown);
        setLabel(res.label);
        qc.invalidateQueries({ queryKey: ["thesis", paperId, docType] });
        toast.success("Document generated");
      }
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to generate"),
  });

  const html = useMemo(() => (markdown ? (marked.parse(markdown, { async: false }) as string) : ""), [markdown]);
  const sections = useMemo(() => extractSections(markdown), [markdown]);

  // Persist manual edits (debounced) so navigating away and back preserves changes.
  const dirtyRef = useRef(false);
  useEffect(() => {
    if (!paperId || !markdown) return;
    if (!dirtyRef.current) { dirtyRef.current = true; return; }
    const h = setTimeout(() => {
      saveFn({ data: { paperId, docType: docType as any, markdown } }).catch(() => {});
    }, 800);
    return () => clearTimeout(h);
  }, [markdown, paperId, docType, saveFn]);

  const noPaper = !papersLoading && !paperId;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <GraduationCap className="h-6 w-6 text-primary" /> Auto Thesis Generator
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {paper ? (
              <>Generating from your selected paper · <span className="font-medium text-foreground">{paper.title}</span></>
            ) : "Turn your uploaded paper into a full academic document."}
          </p>
        </div>
      </div>

      {noPaper && (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          Upload a research paper first — <Link to="/app" className="text-primary hover:underline">go to the dashboard</Link>.
        </div>
      )}

      {paperId && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          {/* Controls */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-card">
            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Document type</div>
              <div className="grid gap-2">
                {DOC_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDocType(t.id)}
                    className={`rounded-xl border p-3 text-left text-sm transition-all ${docType === t.id ? "border-primary bg-primary/5 shadow-glow" : "border-border hover:border-primary/40 hover:bg-accent/40"}`}
                  >
                    <div className="font-medium">{t.label}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">{t.blurb}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3">
              <Field label="Length">
                <Select value={length} onValueChange={(v) => setLength(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Short</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="detailed">Detailed</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Writing style">
                <Select value={style} onValueChange={(v) => setStyle(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="academic">Academic</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Citation style">
                <Select value={citation} onValueChange={(v) => setCitation(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apa">APA</SelectItem>
                    <SelectItem value="ieee">IEEE</SelectItem>
                    <SelectItem value="mla">MLA</SelectItem>
                    <SelectItem value="chicago">Chicago</SelectItem>
                    <SelectItem value="vancouver">Vancouver</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Language">
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["English", "Spanish", "French", "German", "Portuguese", "Italian", "Hindi", "Chinese", "Japanese", "Arabic"].map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Button className="w-full rounded-xl bg-gradient-primary" disabled={gen.isPending} onClick={() => gen.mutate({})}>
              {gen.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {markdown ? "Regenerate document" : "Generate document"}
            </Button>
          </div>

          {/* Editor + preview */}
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 shadow-card">
              <div className="text-sm">
                <span className="text-muted-foreground">Output:</span>{" "}
                <span className="font-medium">{label || DOC_TYPES.find((t) => t.id === docType)?.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {sections.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="outline" className="rounded-full" disabled={gen.isPending}>
                        <RefreshCw className="mr-2 h-3.5 w-3.5" /> Regenerate section
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="max-h-72 overflow-auto">
                      {sections.map((s) => (
                        <DropdownMenuItem key={s} onClick={() => gen.mutate({ sectionOnly: s })}>{s}</DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" className="rounded-full bg-gradient-primary" disabled={!markdown}>
                      <Download className="mr-2 h-3.5 w-3.5" /> Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => downloadMd(markdown, filename(label, "md"))}>
                      <FileDown className="mr-2 h-4 w-4" /> Markdown (.md)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => downloadDocx(markdown, filename(label, "docx"))}>
                      <FileDown className="mr-2 h-4 w-4" /> Word (.docx)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => downloadPdf(markdown, filename(label, "pdf"))}>
                      <FileDown className="mr-2 h-4 w-4" /> PDF (.pdf)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {gen.isPending && !markdown && (
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-soft p-4 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Drafting a {DOC_TYPES.find((t) => t.id === docType)?.label} from your paper…
              </div>
            )}

            {!markdown && !gen.isPending && (
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
                Pick a document type on the left and click <span className="font-medium text-foreground">Generate document</span>.
              </div>
            )}

            {markdown && (
              <div className="grid gap-4 xl:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card shadow-card">
                  <div className="border-b border-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Editor</div>
                  <textarea
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    spellCheck
                    className="h-[70vh] w-full resize-none rounded-b-2xl bg-transparent p-4 font-mono text-xs leading-relaxed outline-none"
                  />
                </div>
                <div className="rounded-2xl border border-border bg-card shadow-card">
                  <div className="border-b border-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Live preview</div>
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none h-[70vh] overflow-auto p-6"
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <div className="mb-1 font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}

function escapeRe(s: string) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function extractSections(md: string): string[] {
  const out: string[] = [];
  const rx = /^#{2,3}\s+(.+?)\s*$/gm;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(md))) out.push(m[1].replace(/^Q\d+\.\s*/, "").trim());
  return Array.from(new Set(out));
}

function filename(label: string, ext: string) {
  const base = (label || "thesis-document").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${base}.${ext}`;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadMd(md: string, name: string) {
  downloadBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), name);
}

async function downloadDocx(md: string, name: string) {
  const docxMod = await import("docx");
  const { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType } = docxMod;
  const children: any[] = [];
  const lines = md.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\|.+\|/.test(line) && /^\|[\s:-]+\|/.test(lines[i + 1] ?? "")) {
      // markdown table
      const rows: string[][] = [];
      while (i < lines.length && /^\|.+\|/.test(lines[i])) {
        if (!/^\|[\s:-]+\|$/.test(lines[i])) {
          rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        }
        i++;
      }
      if (rows.length) {
        children.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: rows.map((r, idx) => new TableRow({
            children: r.map((c) => new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: c, bold: idx === 0 })] })],
            })),
          })),
        }));
        children.push(new Paragraph({ text: "" }));
      }
      continue;
    }
    const h1 = /^#\s+(.*)/.exec(line);
    const h2 = /^##\s+(.*)/.exec(line);
    const h3 = /^###\s+(.*)/.exec(line);
    const li = /^[-*]\s+(.*)/.exec(line);
    const oli = /^\d+\.\s+(.*)/.exec(line);
    if (h1) children.push(new Paragraph({ text: h1[1], heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }));
    else if (h2) children.push(new Paragraph({ text: h2[1], heading: HeadingLevel.HEADING_1 }));
    else if (h3) children.push(new Paragraph({ text: h3[1], heading: HeadingLevel.HEADING_2 }));
    else if (li) children.push(new Paragraph({ text: li[1], bullet: { level: 0 } }));
    else if (oli) children.push(new Paragraph({ text: oli[1], numbering: { reference: "num", level: 0 } as any }));
    else if (line.trim() === "") children.push(new Paragraph({ text: "" }));
    else children.push(new Paragraph({ children: inlineRuns(line, TextRun) }));
    i++;
  }
  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, name);
}

function inlineRuns(line: string, TextRun: any) {
  const parts: any[] = [];
  const rx = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0; let m: RegExpExecArray | null;
  while ((m = rx.exec(line))) {
    if (m.index > last) parts.push(new TextRun(line.slice(last, m.index)));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(new TextRun({ text: tok.slice(2, -2), bold: true }));
    else if (tok.startsWith("`")) parts.push(new TextRun({ text: tok.slice(1, -1), font: "Courier New" }));
    else parts.push(new TextRun({ text: tok.slice(1, -1), italics: true }));
    last = m.index + tok.length;
  }
  if (last < line.length) parts.push(new TextRun(line.slice(last)));
  return parts.length ? parts : [new TextRun(line)];
}

async function downloadPdf(md: string, name: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 48; const marginTop = 56; const pageW = doc.internal.pageSize.getWidth(); const pageH = doc.internal.pageSize.getHeight();
  const maxW = pageW - marginX * 2;
  let y = marginTop;
  const addLine = (text: string, size: number, bold: boolean, gapAfter = 6) => {
    doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, maxW);
    for (const l of lines) {
      if (y > pageH - marginTop) { doc.addPage(); y = marginTop; }
      doc.text(l, marginX, y); y += size * 1.25;
    }
    y += gapAfter;
  };
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`([^`]+)`/g, "$1");
    const h1 = /^#\s+(.*)/.exec(line);
    const h2 = /^##\s+(.*)/.exec(line);
    const h3 = /^###\s+(.*)/.exec(line);
    const li = /^[-*]\s+(.*)/.exec(line);
    const oli = /^\d+\.\s+(.*)/.exec(line);
    if (h1) addLine(h1[1], 20, true, 10);
    else if (h2) addLine(h2[1], 15, true, 8);
    else if (h3) addLine(h3[1], 12, true, 6);
    else if (li) addLine("• " + li[1], 11, false, 3);
    else if (oli) addLine(oli[1], 11, false, 3);
    else if (line.trim() === "") y += 6;
    else addLine(line, 11, false, 3);
  }
  doc.save(name);
}