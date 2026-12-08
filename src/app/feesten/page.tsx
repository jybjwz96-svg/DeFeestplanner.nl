import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Wand2 } from "lucide-react";
import { listPartyTypes } from "@/lib/db/catalog";
import { PartyCard } from "@/components/PartyCard";
import { QuickStart } from "@/components/QuickStart";
import { seasonalOrder } from "@/lib/seasonal";

/** Twee keer per dag opnieuw opbouwen, zodat de volgorde bij het seizoen past. */
export const revalidate = 43200;

export const metadata: Metadata = { title: "Feest organiseren: kies je feest en krijg een gratis checklist", description: "Kies uit ruim twintig feesten, van kinderfeestje en verjaardag tot babyshower en bruiloft, en krijg direct een gratis checklist, takenlijst en planning.", alternates: { canonical: "/feesten" } };

export default async function FeestenPage() {
  // Wat nu bij het seizoen past bovenaan; het zomerfeest zakt in de winter naar onderen.
  const parties = seasonalOrder(await listPartyTypes());
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Standaardfeesten</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Kies je feest</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Elk feest is volledig uitgewerkt met benodigdheden, aantallen en een checklist. Kies er één en stem het in een paar vragen af op jouw situatie.
        </p>
      </header>
      <div className="mt-8">
        <QuickStart parties={parties.map((p) => ({ slug: p.slug, name: p.name, defaultGuests: p.defaultGuests }))} />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
        {parties.map((p, i) => (
          <PartyCard key={p.slug} party={p} defer={i >= 6} />
        ))}
        <Link
          href="/eigen-feest"
          className="group col-span-2 flex flex-col sm:col-span-1 sm:min-h-72 items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed border-sand-300 p-5 sm:p-8 text-center transition hover:border-accent hover:bg-white"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-accent">
            <Wand2 className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-semibold">Iets anders in gedachten?</span>
          <span className="max-w-xs text-sm text-ink-soft">Beschrijf je eigen feest en de assistent stelt een passende planning samen.</span>
          <span className="btn btn-secondary btn-sm mt-2 group-hover:border-accent">Eigen feest maken</span>
        </Link>
      </div>
    </div>
  );
}
