import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { listPapers } from "@/lib/papers.functions";
import { resolveSelectedPaper } from "@/lib/paper-selection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

type Paper = Awaited<ReturnType<typeof listPapers>>[number];
type Selection = {
  paper: Paper | undefined;
  papers: Paper[];
  isLoading: boolean;
  error: Error | null;
  selectPaper: (id: string) => void;
  retry: () => void;
};
const PaperContext = createContext<Selection | null>(null);

export function PaperSelectionProvider({ children }: { children: ReactNode }) {
  const list = useServerFn(listPapers);
  const query = useQuery({ queryKey: ["papers"], queryFn: () => list() });
  const [selectedId, setSelectedId] = useState<string>();
  const location = useRouterState({ select: (state) => state.location });
  const navigate = useNavigate();
  const detailId = location.pathname.startsWith("/app/papers/") ? location.pathname.split("/")[3] : undefined;
  const requestedId = detailId ?? (typeof location.search["paperId"] === "string" ? location.search["paperId"] : undefined);
  const papers = query.data ?? [];
  const paper = resolveSelectedPaper(papers, requestedId, selectedId);
  const activeId = paper?.id;
  useEffect(() => {
    if (activeId) setSelectedId(activeId);
  }, [activeId]);

  const selectPaper = (id: string) => {
    setSelectedId(id);
    if (detailId) void navigate({ to: "/app/papers/$paperId", params: { paperId: id } });
    else if (location.pathname === "/app/chat") void navigate({ to: "/app/chat", search: { paperId: id } });
  };
  return <PaperContext.Provider value={{ paper, papers, isLoading: query.isLoading, error: query.error, selectPaper, retry: () => { void query.refetch(); } }}>{children}</PaperContext.Provider>;
}

export function useSelectedPaper() {
  const selection = useContext(PaperContext);
  if (!selection) throw new Error("Paper selection requires the workspace layout");
  return selection;
}

export function PaperSelector() {
  const { paper, papers, isLoading, error, selectPaper, retry } = useSelectedPaper();
  const ready = papers.filter((item) => item.status === "processed");
  return <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-xs">
    <Select value={paper?.id ?? ""} onValueChange={selectPaper} disabled={isLoading || !!error || !ready.length}>
      <SelectTrigger aria-label="Select paper" title={paper?.title} className="h-10 min-w-0 bg-card [&>span]:min-w-0 [&>span]:truncate">
        <SelectValue placeholder={isLoading ? "Loading papers…" : error ? "Unable to load papers" : "No analyzed papers"} />
      </SelectTrigger>
      <SelectContent className="max-w-[calc(100vw-2rem)] sm:max-w-lg">
        {ready.map((item) => <SelectItem key={item.id} value={item.id} className="[&>span:last-child]:line-clamp-2 [&>span:last-child]:break-words">{item.title}</SelectItem>)}
      </SelectContent>
    </Select>
    {error && <Button variant="ghost" size="icon" aria-label="Retry loading papers" title="Retry loading papers" onClick={retry}><RefreshCw className="h-4 w-4" /></Button>}
  </div>;
}