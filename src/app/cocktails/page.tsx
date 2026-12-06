import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { GlassWater, Info, Search, Wine } from "lucide-react";
import { COCKTAILS, type Cocktail, type Ingredient } from "@/data/cocktails";
import { PARTY_TYPES } from "@/data/partyTypes";
import { ADULT_NOTICE, shopById, shopSearchUrl } from "@/lib/shops";

export const metadata: Metadata = {
  title: "Cocktails en mocktails voor je feest",
  description: "Eenvoudige recepten voor cocktails en alcoholvrije mocktails, met tips om ze voor een hele groep te maken en waar je de ingrediënten haalt.",
  alternates: { canonical: "/cocktails" },
};

const REL = "noopener noreferrer nofollow sponsored";
const PARTY_NAME = Object.fromEntries(PARTY_TYPES.map((p) => [p.slug, p.name]));

function IngredientLink({ i }: { i: Ingredient }) {
  if (i.kind === "basis") return null;
  const shop = shopById(i.kind === "alcohol" ? "gall" : "ah");
  if (!shop) return null;
  return (
    <a href={shopSearchUrl(shop, i.search ?? i.name)} target="_blank" rel={REL} className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink" title={`Zoek ${i.name} bij ${shop.name}`}>
      <Search className="h-3 w-3" /> {shop.name}
    </a>
  );
}

function Glass({ colors }: { colors: [string, string] }) {
  return (
    <svg viewBox="0 0 80 100" className="h-24 w-20" aria-hidden>
      <path d="M14 10 h52 l-6 78 a6 6 0 0 1 -6 6 h-28 a6 6 0 0 1 -6 -6 Z" fill="white" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} />
      <path d="M17 34 h46 l-4.5 53 a5 5 0 0 1 -5 5 h-27 a5 5 0 0 1 -5 -5 Z" fill={colors[0]} />
      <circle cx={30} cy={50} r={5} fill="white" opacity={0.6} />
      <circle cx={46} cy={62} r={4} fill="white" opacity={0.5} />
      <circle cx={60} cy={20} r={11} fill={colors[1]} />
      <circle cx={60} cy={20} r={7} fill="white" opacity={0.35} />
    </svg>
  );
}

function Card({ c }: { c: Cocktail }) {
  return (
    <article id={c.id} className="card scroll-mt-24 p-6">
      <div className="flex items-start gap-4">
        <span className="text-ink">
          <Glass colors={c.colors} />
        </span>
        <div className="min-w-0">
          <p className="eyebrow">{c.alcoholFree ? "Mocktail · alcoholvrij" : "Cocktail · 18+"}</p>
          <h3 className="mt-1 text-2xl font-semibold">{c.name}</h3>
          <p className="text-sm text-ink-soft">{c.tagline}</p>
          <p className="mt-1 text-xs text-ink-muted">Glas: {c.glass} · recept voor 1 glas</p>
        </div>
      </div>
      <h4 className="mt-5 text-sm font-semibold">Ingrediënten</h4>
      <ul className="mt-2 divide-y divide-sand-100 text-sm">
        {c.ingredients.map((i) => (
          <li key={i.name} className="flex items-center justify-between gap-2 py-1.5">
            <span>
              <span className="font-medium">{i.amount}</span> {i.name.toLowerCase()}
            </span>
            <IngredientLink i={i} />
          </li>
        ))}
      </ul>
      <h4 className="mt-5 text-sm font-semibold">Zo maak je hem</h4>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink-soft">
        {c.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {c.batchTip && <p className="mt-4 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip voor een groep: {c.batchTip}</p>}
      {c.parties && c.parties.length > 0 && (
        <p className="mt-4 text-xs text-ink-muted">
          Past bij:{" "}
          {c.parties
            .filter((slug) => PARTY_NAME[slug])
            .map((slug, i) => (
              <span key={slug}>
                {i > 0 && ", "}
                <Link href={`/cocktails?feest=${slug}`} className="underline hover:text-accent" scroll={false}>
                  {PARTY_NAME[slug]}
                </Link>
              </span>
            ))}
        </p>
      )}
    </article>
  );
}

export default async function CocktailsPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const withDrinks = PARTY_TYPES.filter((p) => COCKTAILS.some((c) => c.parties?.includes(p.slug)));
  const party = typeof feest === "string" ? withDrinks.find((p) => p.slug === feest) : undefined;
  const list = party ? COCKTAILS.filter((c) => c.parties?.includes(party.slug)) : COCKTAILS;
  const kidsParty = party && ["kinderfeest", "tienerfeest", "communie"].includes(party.slug);
  const withAlcohol = kidsParty ? [] : list.filter((c) => !c.alcoholFree);
  const mocktails = list.filter((c) => c.alcoholFree);
  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Eten en drinken</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Cocktails en mocktails</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Een paar makkelijke recepten die altijd werken, met tips om ze voor een hele groep te maken. Bij elk ingrediënt zie je waar je het kunt halen.
      </p>
      <p className="mt-4 flex max-w-2xl items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-dark">
        <Info className="mt-0.5 h-4 w-4 shrink-0" /> {ADULT_NOTICE} Zorg ook altijd voor lekkere alcoholvrije drankjes.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Kies een feest">
        <Link href="/cocktails" className={chip(!party)} scroll={false}>
          Alle drankjes
        </Link>
        {withDrinks.map((p) => (
          <Link key={p.slug} href={`/cocktails?feest=${p.slug}`} className={chip(party?.slug === p.slug)} scroll={false}>
            {p.name}
          </Link>
        ))}
      </nav>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <GlassWater className="h-5 w-5 text-accent" /> Mocktails (alcoholvrij)
        </h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {mocktails.map((c) => (
            <Card key={c.id} c={c} />
          ))}
        </div>
      </section>

      {withAlcohol.length > 0 && (
      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <Wine className="h-5 w-5 text-accent" /> Cocktails (18+)
        </h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {withAlcohol.map((c) => (
            <Card key={c.id} c={c} />
          ))}
        </div>
      </section>
      )}

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={party ? `/hapjes?feest=${party.slug}` : "/hapjes"} className="btn btn-secondary">
          Hapjes erbij
        </Link>
        <Link href="/alles-voor-je-feest" className="btn btn-secondary">
          Alles voor je feest
        </Link>
      </div>
    </div>
  );
}
