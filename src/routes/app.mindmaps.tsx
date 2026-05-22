import { createFileRoute } from "@tanstack/react-router";
import { Network } from "lucide-react";
import { ComingSoon } from "@/components/app/ComingSoon";
export const Route = createFileRoute("/app/mindmaps")({
  component: () => <ComingSoon title="Mind Maps" desc="Interactive concept maps across your entire library." icon={Network} />,
});
