import { createFileRoute } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { ComingSoon } from "@/components/app/ComingSoon";
export const Route = createFileRoute("/app/flashcards")({
  component: () => <ComingSoon title="Flashcards" desc="Auto-generated spaced-repetition cards from every paper." icon={BookOpen} />,
});
