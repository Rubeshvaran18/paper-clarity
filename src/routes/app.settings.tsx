import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/app/ComingSoon";
export const Route = createFileRoute("/app/settings")({
  component: () => <ComingSoon title="Settings" desc="Profile, API keys, theme and notification preferences." icon={Settings} />,
});
