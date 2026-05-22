import { createFileRoute } from "@tanstack/react-router";
import { GitBranch } from "lucide-react";
import { ComingSoon } from "@/components/app/ComingSoon";
export const Route = createFileRoute("/app/citations")({
  component: () => <ComingSoon title="Citation Graph" desc="Explore the network of authors, references and influence." icon={GitBranch} />,
});
