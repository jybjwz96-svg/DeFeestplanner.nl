import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, Check, ChevronDown, Lightbulb, Mail } from "lucide-react";
import { getPartyType, listArticles, listCategories, listPartyTypes, productLinksByArticle } from "@/lib/db/catalog";
import { PartyVisual } from "@/components/Visuals";
import { PartyPlanner } from "@/components/checklist/PartyPlanner";
import { MusicLinks } from "@/components/ideas/MusicLinks";
import { ExtrasTabs } from "@/components/ideas/ExtrasTabs";
import { BudgetCounter } from "@/components/budget/BudgetCounter";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { GameCard } from "@/components/ideas/GameCard";
import { gamesForParty } from "@/data/games";
import { guideForParty } from "@/data/guides";
import { snacksForParty } from "@/data/snacks";
import { drinksForParty } from "@/data/cocktails";
import { SnackCard } from "@/components/ideas/SnackCard";
import { CostumeStrip, QuickNav, SWIPE_ITEM, SWIPE_ROW, TreatStrip, costumesFor, treatsFor } from "@/components/ideas/PartyExtras";
import { VenueQuick } from "@/components/ideas/VenueFinder";
import { PinButton } from "@/components/PinButton";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import { Faq } from "@/components/Faq";
import { Draaiboek } from "@/components/draaiboek/Draaiboek";
import { partyFaq, partyHeading } from "@/lib/partySeo";
import { GIFT_GUIDES, SHOP_GUIDES, THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { buildThemePacks } from "@/lib/themePacks";
import { KidsThemePicker, type PickerTheme } from "@/components/kids/KidsThemePicker";
import { finderGroups } from "@/data/kidsFinder";
import { KIDS_THEME_META } from "@/data/kidsThemeMeta";

/** Feesten waar een wenslijst voor de hand ligt: daar staat een knop bovenaan. */
const WISHLIST_PARTIES = ["verjaardagsfeest", "kinderfeest", "babyshower", "bruiloft", "housewarming", "communie", "jubileumfeest", "tienerfeest", "genderreveal"];
/** Kinderfeest-thema's voor de themakiezer op de kinderfeestpagina. */
function pickerThemes(): PickerTheme[] {
  return THEME_GUIDES.flatMap((t) => {
    const m = KIDS_THEME_META[t.slug];
    if (!m) return [];
    const costume = m.costumeKids ? SHOP_GUIDES.find((g) => g.slug === m.costumeKids) : undefined;
    return [{ slug: t.slug, href: shopGuidePath(t), short: t.short, emoji: t.emoji, group: t.group, age: m.age, invite: m.invite, costumeHref: costume ? shopGuidePath(costume) : null, costumeLabel: costume ? costume.short : null }];
  });
}
/** Passende cadeau-pagina's per feest. */
const GIFTS_FOR: Record<string, string[]> = {
  verjaardagsfeest: ["cadeau-21-jaar", "cadeau-30-jaar", "cadeau-40-jaar", "cadeau-abraham-sarah", "cadeau-60-jaar"],
  kinderfeest: ["cadeau-kinderfeestje", "cadeau-eerste-verjaardag"],
  tienerfeest: ["cadeau-tiener", "cadeau-18-jaar"],
  babyshower: ["kraamcadeau"],
  genderreveal: ["kraamcadeau"],
  bruiloft: ["huwelijkscadeau"],
  jubileumfeest: ["cadeau-huwelijksjubileum", "cadeau-abraham-sarah", "cadeau-pensioen"],
  vrijgezellenfeest: ["cadeau-vrijgezellenfeest"],
  communie: ["cadeau-communie"],
  afscheidsfeest: ["cadeau-pensioen", "cadeau-geslaagd"],
  housewarming: ["housewarming-cadeau"],
  sinterklaas: ["schoencadeautjes-sinterklaas"],
  kerstfeest: ["kerstcadeau"],
  winterfeest: ["kerstcadeau"],
  themafeest: ["cadeau-30-jaar", "cadeau-40-jaar"],
  zomerfeest: ["cadeau-geslaagd"],
};

/** Productlinks worden in de database beheerd; elke 5 minuten opnieuw ophalen. */
export const revalidate = 300;

export async function generateStaticParams() {
  return (await listPartyTypes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPartyType((await params).slug);
  return p
    ? {
        title: `${partyHeading(p)}: gratis checklist en planning`,
        description: `${p.tagline.replace(/[.!?]?$/, ".")} Met een gratis checklist, takenlijst en tijdsplanning, afgestemd op jouw aantal gasten.`.slice(0, 300),
        alternates: { canonical: `/feesten/${p.slug}` },
      }
    : {};
}

export default async function FeestPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const party = await getPartyType(slug);
  if (!party) notFound();
  const [articles, categories, links] = await Promise.all([listArticles(), listCategories(), productLinksByArticle()]);
  const guide = guideForParty(party.slug);
  const games = gamesForParty(party.slug, 3);
  const snacks = snacksForParty(party.slug, 3);
  const drinks = drinksForParty(party.slug);
  const drinkList = [...drinks.mocktails, ...drinks.cocktails];
  const hasCostumes = costumesFor(party.slug).length > 0;
  const hasTreats = treatsFor(party.slug).length > 0;
  // Bij kinderfeest en verkleedfeesten horen spelletjes, kostuums en traktaties bovenaan, vóór de checklist.
  const extrasFirst = hasCostumes || hasTreats;
  const gamesFirst = party.slug === "kinderfeest";
  const nav = [
    hasCostumes && { href: "#verkleden", label: "🎭 Kostuums" },
    hasTreats && { href: "#traktaties", label: "🍓 Traktaties" },
    games.length > 0 && { href: gamesFirst ? "#spelletjes-boven" : "#spelletjes", label: "🎲 Spelletjes" },
    { href: "#checklist", label: "✅ Checklist" },
    (snacks.length > 0 || drinkList.length > 0) && { href: "#hapjes", label: "🍢 Hapjes en drankjes" },
    { href: "#locaties", label: "📍 Locaties" },
    { href: "#muziek", label: "🎵 Muziek" },
    { href: "#vragen", label: "❓ Vragen" },
  ].filter((x): x is { href: string; label: string } => !!x);

  const gamesBlock = gamesFirst && games.length > 0 && (
    <section id="spelletjes-boven" className="container-page mt-12 scroll-mt-24">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Spelletjes</p>
          <h2 className="mt-1 text-2xl font-semibold sm:mt-2 sm:text-3xl">Leuk om te doen</h2>
        </div>
        <Link href="/spelletjes" className="btn btn-secondary btn-sm self-start sm:self-auto">
          Meer spelletjes
        </Link>
      </div>
      <div className={`${SWIPE_ROW} md:grid-cols-3`}>
        {games.map((g) => (
          <div key={g.id} className={SWIPE_ITEM}>
            <GameCard g={g} compact />
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="pb-10">
      <JsonLd
        data={breadcrumbLd([
          ["Feesten", "/feesten"],
          [party.name, `/feesten/${party.slug}`],
        ])}
      />
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl?.replace("q=70", "q=40")} name={party.name} className="h-full w-full" size="lg" iconAlign="end" priority sizes="(min-width: 640px) 100vw, 150px" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
        <div className="container-page flex min-h-64 flex-col justify-end pt-12 pb-6 text-white sm:min-h-96 sm:pb-10">
          <Link href="/feesten" className="inline-flex items-center gap-1 self-start text-sm text-white/85 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Alle feesten
          </Link>
          <h1 className="mt-2 text-3xl font-semibold leading-tight drop-shadow sm:text-6xl">{partyHeading(party)}</h1>
          <p className="mt-2 max-w-2xl text-base text-white/90 sm:text-lg">{party.tagline}</p>
          <p className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold sm:text-sm">
            {[`👥 Voor ${party.defaultGuests} gasten (aan te passen)`, "✅ Complete checklist", "📅 Takenlijst"].map((t) => (
              <span key={t} className="rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/25 backdrop-blur-sm">
                {t}
              </span>
            ))}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="#checklist" className="btn btn-primary btn-sm">
              Start je checklist <ArrowDown className="h-4 w-4" />
            </a>
            <Link href={`/uitnodiging?feest=${party.slug}`} className="btn btn-sm bg-white/95 text-ink hover:bg-white">
              <Mail className="h-4 w-4" /> Maak een uitnodiging
            </Link>
            {WISHLIST_PARTIES.includes(party.slug) && (
              <Link href="/wenslijst" className="btn btn-sm bg-white/95 text-ink hover:bg-white">
                🎁 Wenslijst maken
              </Link>
            )}
            {party.slug === "sinterklaas" && (
              <Link href="/teksten?soort=sinterklaasgedicht" className="btn btn-sm bg-white/95 text-ink hover:bg-white">
                ✍️ Hulp bij je gedicht
              </Link>
            )}
            {(party.slug === "sinterklaas" || party.slug === "kerstfeest") && (
              <Link href="/lootjes" className="btn btn-sm bg-white/95 text-ink hover:bg-white">
                🎁 Lootjes trekken
              </Link>
            )}
            <PinButton kind="feest" slug={party.slug} className="!border-transparent !bg-white/95 !py-1" />
            <FavoriteButton path={`/feesten/${party.slug}`} title={party.name} kind="Feest" className="[&>button]:!border-transparent [&>button]:!bg-white/95 [&>button]:!py-1" />
          </div>
        </div>
      </section>

      <div className="container-page mt-5 grid gap-6 sm:mt-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0">
          <details className="group">
            <summary className="cursor-pointer list-none text-base leading-relaxed text-ink-soft sm:text-lg [&::-webkit-details-marker]:hidden">
              <span className="line-clamp-2 group-open:line-clamp-none">{party.description}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                <span className="group-open:hidden">Lees meer en wat erin zit</span>
                <span className="hidden group-open:inline">Minder tonen</span>
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
              </span>
            </summary>
            <ul className="mt-3 grid grid-cols-2 gap-2 lg:hidden">
              {party.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
            {guide && (
              <Link href={`/gidsen/${guide.slug}`} className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
                {guide.emoji} Lees het stappenplan: {guide.title}
              </Link>
            )}
          </details>
          {party.slug === "kinderfeest" && <KidsThemePicker themes={pickerThemes()} groups={finderGroups()} />}
          {(GIFTS_FOR[party.slug] ?? []).length > 0 && (
            <div className="-mx-1 mt-3 flex items-center gap-2 overflow-x-auto px-1 pb-1 text-sm sm:flex-wrap sm:overflow-visible">
              <span className="shrink-0 text-ink-muted">Cadeau nodig?</span>
              {GIFTS_FOR[party.slug].map((slug) => {
                const g = GIFT_GUIDES.find((x) => x.slug === slug);
                return g ? (
                  <Link key={slug} href={shopGuidePath(g)} className="shrink-0 whitespace-nowrap rounded-full bg-accent-soft/60 px-3 py-1 font-semibold text-accent hover:bg-accent-soft">
                    {g.emoji} {g.short}
                  </Link>
                ) : null;
              })}
            </div>
          )}
        </div>
        <ul className="hidden grid-cols-2 gap-2 self-start lg:grid">
          {party.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {h}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page mt-5 sm:mt-8">
        <QuickNav items={nav} />
      </div>

      {extrasFirst && (
        <div className="container-page mt-10 space-y-12">
          <CostumeStrip slug={party.slug} />
          <TreatStrip slug={party.slug} />
        </div>
      )}
      {gamesFirst && gamesBlock}

      <div id="checklist" className="container-page mt-12 scroll-mt-24">
        <PartyPlanner party={party} articles={articles} categories={categories} links={links} themePacks={party.slug === "kinderfeest" ? buildThemePacks() : undefined} />
      </div>

      <section id="extras" className="cv-auto container-page mt-12 scroll-mt-24">
        <ExtrasTabs
          tabs={[
            { id: "muziek", label: "🎵 Muziek", content: <MusicLinks slug={party.slug} name={party.name} /> },
            { id: "draaiboek", label: "🕒 Draaiboek", content: <Draaiboek storageKey={`feest:${party.slug}`} partySlug={party.slug} title={party.name} /> },
            {
              id: "locaties",
              label: "📍 Locaties en uitjes",
              content: (
                <div className="card p-5 sm:p-6">
                  <h2 className="text-xl font-semibold">Liever ergens heen?</h2>
                  <p className="mt-1 text-sm text-ink-soft">Vul je woonplaats in en zoek met één tik wat er bij jou in de buurt is.</p>
                  <VenueQuick party={party.slug} guests={party.defaultGuests} startOpen />
                </div>
              ),
            },
            {
              id: "budget",
              label: "💰 Budget",
              content: (
                <div className="grid gap-5 lg:grid-cols-2">
                  <BudgetCounter storageKey={`feest:${party.slug}`} />
                  <div className="card p-6">
                    <h2 className="text-xl font-semibold">🙋 Wie neemt wat mee?</h2>
                    <p className="mt-1 text-sm text-ink-soft">Bespaar op je budget: laat gasten zelf kiezen wat ze meebrengen, zoals een salade of het toetje. Zo komt er niets dubbel.</p>
                    <Link href="/wie-neemt-wat-mee" className="btn btn-secondary btn-sm mt-3">
                      Maak een meeneemlijst
                    </Link>
                  </div>
                </div>
              ),
            },
            ...(snacks.length > 0 || drinkList.length > 0
              ? [
                  {
                    id: "hapjes",
                    label: "🍢 Hapjes en drankjes",
                    content: (
                      <>
                        {snacks.length > 0 && (
                          <div className="grid gap-5 md:grid-cols-3">
                            {snacks.map((s) => (
                              <SnackCard key={s.id} s={s} compact />
                            ))}
                          </div>
                        )}
                        {drinkList.length > 0 && (
                          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {drinkList.map((c) => (
                              <Link key={c.id} href={`/cocktails?feest=${party.slug}#${c.id}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
                                <span className="h-10 w-10 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }} aria-hidden />
                                <span className="min-w-0">
                                  <span className="block text-xs text-ink-muted">{c.alcoholFree ? "Mocktail · alcoholvrij" : "Cocktail · 18+"}</span>
                                  <span className="block truncate font-semibold">{c.name}</span>
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                        <Link href={`/hapjes?feest=${party.slug}`} className="btn btn-secondary mt-5">
                          Meer hapjes
                        </Link>
                      </>
                    ),
                  },
                ]
              : []),
            ...(!gamesFirst && games.length > 0
              ? [
                  {
                    id: "spelletjes",
                    label: "🎲 Spelletjes",
                    content: (
                      <>
                        <div className="grid gap-5 md:grid-cols-3">
                          {games.map((g) => (
                            <GameCard key={g.id} g={g} compact />
                          ))}
                        </div>
                        <Link href="/spelletjes" className="btn btn-secondary mt-5">
                          Meer spelletjes
                        </Link>
                      </>
                    ),
                  },
                ]
              : []),
            {
              id: "ideeen",
              label: "💡 Ideeën",
              content: (
                <div className="grid gap-5 md:grid-cols-3">
                  {party.inspiration.map((i) => (
                    <article key={i.title} className="card p-6">
                      <Lightbulb className="h-6 w-6 text-gold" strokeWidth={1.6} />
                      <h3 className="mt-3 text-lg font-semibold">{i.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{i.text}</p>
                    </article>
                  ))}
                </div>
              ),
            },
            {
              id: "handig",
              label: "🧰 Handig",
              content: (
                <div className="flex flex-wrap gap-2">
                  {party.slug === "sinterklaas" && (
                    <Link href="/teksten?soort=sinterklaasgedicht" className="btn btn-secondary">
                      ✍️ Hulp bij je Sinterklaasgedicht
                    </Link>
                  )}
                  {["verjaardagsfeest", "bruiloft", "jubileumfeest", "afscheidsfeest"].includes(party.slug) && (
                    <Link href="/teksten?soort=speech" className="btn btn-secondary">
                      🎤 Hulp bij een speech
                    </Link>
                  )}
                  {["kerstfeest", "sinterklaas", "babyshower", "bruiloft", "verjaardagsfeest", "jubileumfeest", "winterfeest", "vrijgezellenfeest"].includes(party.slug) && (
                    <Link href="/bingo" className="btn btn-secondary">
                      🎲 Feestbingo om te printen
                    </Link>
                  )}
                  <Link href={`/uitnodiging?feest=${party.slug}`} className="btn btn-secondary">
                    ✉️ Uitnodiging maken
                  </Link>
                  <Link href={`/aanbiedingen?feest=${party.slug}`} className="btn btn-secondary">
                    🛍️ Shoppen voor dit feest
                  </Link>
                  <Link href={`/locatie-huren?feest=${party.slug}`} className="btn btn-secondary">
                    📍 Locatie huren in de buurt
                  </Link>
                  <Link href={`/bedankkaartje?feest=${party.slug}`} className="btn btn-secondary">
                    💌 Bedankkaartje voor na het feest
                  </Link>
                </div>
              ),
            },
          ]}
        />
      </section>

      <div id="vragen" className="cv-auto container-page mt-12 max-w-3xl scroll-mt-24">
        <Faq items={partyFaq(party, articles)} />
      </div>
    </div>
  );
}
