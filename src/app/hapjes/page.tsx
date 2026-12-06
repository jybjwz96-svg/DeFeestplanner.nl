import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { PARTY_TYPES } from "@/data/partyTypes";
import { SNACKS, SNACK_KINDS } from "@/data/snacks";
import { EFFORT, SnackDetails } from "@/components/ideas/SnackCard";
import { IdeaGroup, IdeaRow } from "@/components/ideas/IdeaGroup";
import { OpenFromHash } from "@/components/ideas/OpenFromHash";
import { GearBlock } from "@/components/ShopButtons";
import { SNACK_PAGE_GEAR } from "@/lib/gear";

export const metadata: Metadata = {
  title: "Hapjes voor een feest: 40 makkelijke ideeën",
  description: "Makkelijke hapjes voor elk feest: warme hapjes, koude borrelhapjes, frisse en zoete ideeën. Met wat je nodig hebt, hoe je het maakt en recepten bij Allerhande.",
  alternates: { canonical: "/hapjes" },
};

export default async function HapjesPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const withSnacks = PARTY_TYPES.filter((p) => SNACKS.some((s) => s.parties.includes(p.slug)));
  const party = typeof feest === "string" ? withSnacks.find((p) => p.slug === feest) : undefined;
  const list = party ? SNACKS.filter((s) => s.parties.includes(party.slug)) : SNACKS;
  const chip = (on: boolean) => `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;
  const groups = SNACK_KINDS.map((k) => ({ ...k, items: list.filter((s) => s.kind === k.id) })).filter((g) => g.items.length);

  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <OpenFromHash />
      <p className="eyebrow">Eten en drinken</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Hapjes voor je feest</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        {list.length} makkelijke hapjes die altijd in de smaak vallen. Tik op een hapje voor wat je nodig hebt, hoe je het maakt en meer recepten.
      </p>
      <nav className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Kies een feest">
        <Link href="/hapjes" className={chip(!party)} scroll={false}>
          Alle hapjes
        </Link>
        {withSnacks.map((p) => (
          <Link key={p.slug} href={`/hapjes?feest=${p.slug}`} className={chip(party?.slug === p.slug)} scroll={false}>
            {p.name}
          </Link>
        ))}
      </nav>

      <div className="mt-8 space-y-4">
        {groups.map((g, i) => (
          <IdeaGroup key={g.id} id={`soort-${g.id}`} title={g.label} emoji={g.emoji} count={g.items.length} open={i === 0}>
            {g.items.map((s) => (
              <IdeaRow key={s.id} id={s.id} emoji={s.emoji} title={s.name} sub={`${EFFORT[s.effort]}${s.perPerson ? ` · ${s.perPerson} per persoon` : ""}`}>
                <SnackDetails s={s} />
              </IdeaRow>
            ))}
          </IdeaGroup>
        ))}
      </div>

      <GearBlock items={SNACK_PAGE_GEAR} title="Handig voor je hapjestafel" intro="Spullen die je bij elk feest weer gebruikt." />

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={party ? `/cocktails?feest=${party.slug}` : "/cocktails"} className="btn btn-secondary">
          Cocktails en mocktails
        </Link>
        <Link href="/hoeveel-heb-ik-nodig" className="btn btn-secondary">
          Hoeveel heb ik nodig?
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
