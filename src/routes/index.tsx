import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Showcase } from "@/components/landing/Showcase";
import { Faq } from "@/components/landing/Faq";
import { CtaFooter } from "@/components/landing/CtaFooter";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Papertwin \u2014 AI Research Workspace" }, { name: "description", content: "Transform research papers into summaries, AI conversations, scientific visuals, presentations and academic documents with Papertwin." }, { property: "og:title", content: "Papertwin \u2014 AI Research Workspace" }, { property: "og:description", content: "Transform research papers into summaries, AI conversations, scientific visuals, presentations and academic documents with Papertwin." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Showcase />
        <Faq />
        <CtaFooter />
      </main>
    </div>
  );
}
