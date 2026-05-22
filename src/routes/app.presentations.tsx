import { createFileRoute } from "@tanstack/react-router";
import { Presentation } from "lucide-react";
import { ComingSoon } from "@/components/app/ComingSoon";
export const Route = createFileRoute("/app/presentations")({
  component: () => <ComingSoon title="Presentations" desc="One-click PPT decks from any paper." icon={Presentation} />,
});
