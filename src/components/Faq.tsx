import { ChevronDown } from "lucide-react";
import { JsonLd, faqLd } from "@/components/JsonLd";

/**
 * Veelgestelde vragen, inklapbaar (dus geen extra scrollen). De antwoorden staan wel in de HTML,
 * zodat Google ze kan lezen; ook als FAQPage voor de zoekresultaten.
 */
export function Faq({ items, title = "Veelgestelde vragen", className = "" }: { items: { q: string; a: string }[]; title?: string; className?: string }) {
  if (!items.length) return null;
  return (
    <section className={className} aria-labelledby="faq-titel">
      <JsonLd data={faqLd(items)} />
      <h2 id="faq-titel" className="text-2xl font-semibold sm:text-3xl">
        {title}
      </h2>
      <div className="card mt-4 divide-y divide-sand-100 overflow-hidden">
        {items.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-4 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
