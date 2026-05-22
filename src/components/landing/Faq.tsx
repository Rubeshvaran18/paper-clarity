import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
const faqs = [
  { q: "What file types are supported?", a: "PDF and DOCX up to 50MB. We also support arXiv URLs." },
  { q: "Is my data private?", a: "Yes. Papers are encrypted at rest and never used to train shared models." },
  { q: "Which AI models do you use?", a: "A blend of frontier models from OpenAI and Google, plus our own NLP pipeline tuned for academic text." },
  { q: "Can I cancel anytime?", a: "Absolutely — Pro is month-to-month with no commitment." },
  { q: "Do you support collaboration?", a: "Team plans include shared libraries and collaborative annotations." },
];
export function Faq() {
  return (
    <section id="faq" className="relative py-24">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked</h2>
        <Accordion type="single" collapsible className="mt-10">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}