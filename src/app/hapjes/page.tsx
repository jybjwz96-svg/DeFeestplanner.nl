import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { PARTY_TYPES } from "@/data/partyTypes";
import { SNACKS, SNACK_KINDS } from "@/data/snacks";
import { SnackCard } from "@/components/ideas/SnackCard";

export const metadata: Metadata = {
  title: "Hapjes voor een feest: makkelijke ideeën",
  description: "Makkelijke hapjes per feest: bladerdeeg-kerstboompjes, een Hollandse borrelplank met bitterballen en kaas, mini-quiches en meer.",
  alternates: { canonical: "/hapjes" },
};

export default async function HapjesPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const withSnacks = PARTY_TYPES.filter((p) => SNACKS.some((s) => s.parties.includes(p.slug)));
  const party = typeof feest === "string" ? withSnacks.find((p) => p.slug === feest) : undefined;
  const list = party ? SNACKS.filter((s) => s.parties.includes(party.slug)) : SNACKS;
  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Eten en drinken</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Hapjes voor je feest</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Makkelijke hapjes die altijd in de smaak vallen, met wat je nodig hebt en hoe je het maakt. Kies je feest en je ziet wat erbij past.
      </p>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Kies een feest">
        <Link href="/hapjes" className={chip(!party)} scroll={false}>
          Alle hapjes
        </Link>
        {withSnacks.map((p) => (
          <Link key={p.slug} href={`/hapjes?feest=${p.slug}`} className={chip(party?.slug === p.slug)} scroll={false}>
            {p.name}
          </Link>
        ))}
      </nav>

      {SNACK_KINDS.map((k) => {
        const items = list.filter((s) => s.kind === k.id);
        if (!items.length) return null;
        return (
          <section key={k.id} className="mt-10">
            <h2 className="text-2xl font-semibold">{k.label}</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {items.map((s) => (
                <SnackCard key={s.id} s={s} />
              ))}
            </div>
          </section>
        );
      })}

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/cocktails" className="btn btn-secondary">
          Cocktails en mocktails
        </Link>
        {party && (
          <Link href={`/feesten/${party.slug}`} className="btn btn-secondary">
            Plan je {party.name.toLowerCase()}
          </Link>
        )}
      </div>
    </div>
  );
}
