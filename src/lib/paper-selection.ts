type SelectablePaper = { id: string; status: string };

export function resolveSelectedPaper<T extends SelectablePaper>(papers: T[], requestedId?: string, selectedId?: string) {
  const ready = papers.filter((paper) => paper.status === "processed");
  return ready.find((paper) => paper.id === requestedId)
    ?? ready.find((paper) => paper.id === selectedId)
    ?? ready[0];
}