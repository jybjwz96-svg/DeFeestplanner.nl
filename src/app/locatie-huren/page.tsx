import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { CheckCircle2 } from "lucide-react";
import { PARTY_TYPES } from "@/data/partyTypes";
import { VenueFinder } from "@/components/ideas/VenueFinder";
import { VENUE_QUESTIONS } from "@/lib/venues";

export const metadata: Metadata = {
  title: "Feestlocatie huren of uitje in de buurt: van zaal tot kartbaan",
  description: "Vind een zaal, restaurant of uitje voor je feest in je eigen woonplaats: van pannenkoekenhuis en binnenspeeltuin tot kartbaan en karaokebar. Met tips voor het boeken.",
  alternates: { canonical: "/locatie-huren" },
};

export default async function LocatieHurenPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const parties = PARTY_TYPES.map((p) => ({ slug: p.slug, name: p.name }));
  const initial = typeof feest === "string" && parties.some((p) => p.slug === feest) ? feest : "";
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Locatie</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Feestlocatie of uitje in de buurt</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Te klein thuis, of wil je zelf niets hoeven opruimen? Vul je woonplaats en soort feest in en we laten zien welke locaties passen, met één klik naar de mogelijkheden bij jou in de buurt.
      </p>
      <div className="mt-8">
        <VenueFinder parties={parties} initialParty={initial} />
      </div>
      <section className="card mt-10 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Vraag dit voordat je boekt</h2>
        <ul className="mt-4 space-y-2">
          {VENUE_QUESTIONS.map((q) => (
            <li key={q} className="flex gap-2 text-ink-soft">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" /> {q}
            </li>
          ))}
        </ul>
      </section>
      <Link href="/feesten" className="btn btn-secondary mt-8">
        Plan je feest
      </Link>
    </div>
  );
}
