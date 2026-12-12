import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { IdeaGroup } from "@/components/ideas/IdeaGroup";
import { ShopButtons } from "@/components/ShopButtons";
import { BolThumb } from "@/components/BolTopPicks";
import { ThemeFinder } from "@/components/kids/ThemeFinder";
import { POPULAR_KIDS_THEMES, KIDS_COSTUME_GUIDES, finderGroups, finderThemes } from "@/data/kidsFinder";
import { KIDS_AGES } from "@/data/kidsAges";
import { THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { unsplash } from "@/data/styles";

export const metadata: Metadata = {
  title: "Kinderfeestje ideeën: thema's, leeftijd, verkleden en checklist",
  description: "Alles voor een kinderfeestje op één plek: 49 thema's, ideeën per leeftijd, verkleedkleding, spelletjes, traktaties en uitdeelcadeautjes, met een gratis checklist.",
  alternates: { canonical: "/kinderfeestjes" },
};

/** De onderdelen van een kinderfeest, als snelle ingangen bovenaan. */
const SHORTCUTS: [string, string, string][] = [
  ["⭐", "#populair", "Populaire thema's"],
  ["🦖", "#themas", "Alle thema's"],
  ["🎂", "#leeftijd", "Per leeftijd"],
  ["🏠", "/gidsen/kinderfeestje-thuis-ideeen", "Feestje thuis"],
  ["🎳", "/gidsen/kinderfeestje-locatie-ideeen", "Uitjes en activiteiten"],
  ["🎈", "#spullen", "Versiering"],
  ["🎭", "#verkleden", "Verkleden"],
  ["🎯", "/spelletjes", "Spelletjes"],
  ["💌", "/uitnodiging?feest=kinderfeest", "Uitnodiging maken"],
  ["🧁", "/traktaties", "Traktaties"],
  ["🍰", "/hapjes", "Taart en hapjes"],
  ["🎁", "#spullen", "Uitdeelcadeautjes"],
];

/** Basisspullen voor elk kinderfeest, los van het thema. */
const BASICS: { title: string; emoji: string; items: [string, string][] }[] = [
  { title: "Versiering", emoji: "🎈", items: [["Cijferballon", "cijferballon"], ["Ballonnen in jouw kleuren", "ballonnen kinderfeest"], ["Slinger 'Happy Birthday'", "happy birthday slinger"], ["Feesthoedjes", "feesthoedjes kinderen"]] },
  { title: "Uitdeelcadeautjes en goodiebags", emoji: "🎁", items: [["Uitdeelzakjes", "uitdeelzakjes kinderfeest"], ["Uitdeelcadeautjes (mix)", "uitdeelcadeautjes kinderfeest"], ["Stickervellen", "stickervellen kinderen"], ["Bellenblaas", "bellenblaas uitdeel"]] },
];

const FAQ = [
  { q: "Hoe kies je een thema voor een kinderfeestje?", a: "Laat de jarige kiezen uit twee of drie thema's die passen bij de leeftijd. Gebruik de filters hierboven: kies een leeftijd en of het feest binnen of buiten is." },
  { q: "Hoe lang duurt een kinderfeestje?", a: "Voor peuters een uur tot anderhalf uur, voor kleuters anderhalf tot twee uur en vanaf 6 jaar twee tot drie uur. Kijk bij de leeftijdspagina's voor een voorbeeldprogramma." },
  { q: "Hoeveel kinderen nodig je uit?", a: "Een vuistregel is: leeftijd plus één. Thuis is zes tot tien kinderen goed te doen; bij een hele klas kies je liever een locatie of extra hulp." },
  { q: "Wat moet je allemaal regelen voor een kinderfeestje?", a: "Uitnodigingen, versiering, taart en drinken, spelletjes, uitdeelcadeautjes en eventueel verkleedkleding. Met de gratis checklist heb je alles in één lijst." },
];

export default function KinderfeestjesPage() {
  const popular = POPULAR_KIDS_THEMES.map((s) => THEME_GUIDES.find((g) => g.slug === s)).filter((g) => !!g);
  const costumes = KIDS_COSTUME_GUIDES();
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([["Kinderfeestjes", "/kinderfeestjes"]])} />
      <p className="eyebrow">Kinderfeestjes</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Kinderfeestje ideeën</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Kies een thema, zie wat je nodig hebt en vink het af. Met ideeën per leeftijd, verkleedkleding, spelletjes en traktaties. Gratis en zonder account.
      </p>

      <nav aria-label="Onderdelen" className="mt-6 grid grid-cols-4 gap-2 lg:grid-cols-6">
        {SHORTCUTS.map(([emoji, href, label]) => (
          <Link key={label} href={href} className="flex flex-col items-center gap-1 rounded-2xl border border-sand-100 bg-white px-1 py-2.5 text-center text-[11px] font-semibold leading-tight transition hover:border-accent hover:text-accent sm:px-2 sm:py-3 sm:text-sm">
            <span className="text-xl sm:text-2xl" aria-hidden>
              {emoji}
            </span>
            {label}
          </Link>
        ))}
      </nav>

      <section id="populair" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-semibold sm:text-3xl">Populaire thema&apos;s</h2>
        <ul className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
          {popular.map((g) => {
            const ph = shopGuidePhoto(g.slug, 400, 240);
            return (
              <li key={g.slug} className="w-40 shrink-0 snap-start sm:w-auto">
                <Link href={shopGuidePath(g)} className="card block overflow-hidden transition hover:-translate-y-0.5">
                  {ph && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ph.src} alt={ph.alt} className="h-24 w-full object-cover sm:h-28" loading="lazy" />
                  )}
                  <span className="block p-3 text-sm font-semibold">
                    {g.emoji} {g.short}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="themas" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-semibold sm:text-3xl">Kies een thema</h2>
        <p className="mt-2 mb-4 text-ink-soft">Filter op leeftijd, soort feest of groep. Elk thema heeft een complete lijst, spelletjes, taartideeën en een checklist.</p>
        <ThemeFinder themes={finderThemes()} groups={finderGroups()} />
      </section>

      <section id="leeftijd" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold sm:text-3xl">Kinderfeestje per leeftijd</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {KIDS_AGES.map((a) => (
            <li key={a.slug}>
              <Link href={`/kinderfeestjes/${a.slug}`} className="card block overflow-hidden transition hover:-translate-y-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={unsplash(a.photo.id, 400, 260)} alt={a.photo.alt} className="h-24 w-full object-cover" loading="lazy" />
                <span className="block p-3 text-sm font-semibold">
                  {a.min}-{a.max} jaar
                  <span className="block text-xs font-normal text-ink-muted">{a.facts.duration}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="verkleden" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold sm:text-3xl">Verkleden voor kinderen</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {costumes.map((g) => {
            const ph = shopGuidePhoto(g.slug, 360, 220);
            return (
              <li key={g.slug}>
                <Link href={shopGuidePath(g)} className="card block h-full overflow-hidden transition hover:-translate-y-0.5">
                  {ph && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ph.src} alt={ph.alt} className="h-20 w-full object-cover" loading="lazy" />
                  )}
                  <span className="block p-2.5 text-sm font-semibold leading-tight">
                    {g.emoji} {g.short}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="spullen" className="mt-12 scroll-mt-24 space-y-3">
        <h2 className="mb-4 text-2xl font-semibold sm:text-3xl">Basisspullen voor elk kinderfeest</h2>
        {BASICS.map((b, n) => (
          <IdeaGroup key={b.title} id={`basis-${n + 1}`} title={b.title} emoji={b.emoji} count={b.items.length} open={n === 0}>
            <ul className="px-5 py-2">
              {b.items.map(([name, search]) => (
                <li key={name} className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-100 py-2 last:border-0">
                  <span className="flex min-w-0 items-center gap-2 text-sm">
                    <BolThumb query={search} />
                    {name}
                  </span>
                  <ShopButtons query={search} />
                </li>
              ))}
            </ul>
          </IdeaGroup>
        ))}
        <p className="text-xs text-ink-muted">Dit zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
      </section>

      <section className="mt-12 grid gap-3 sm:grid-cols-2">
        <Link href="/feesten/kinderfeest#checklist" className="card flex items-center justify-between gap-3 bg-accent-soft/60 p-5 font-semibold transition hover:-translate-y-0.5">
          Maak je kinderfeest-checklist <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/gidsen/kinderfeestje-organiseren" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          Stappenplan: kinderfeestje organiseren <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/cadeau-ideeen/cadeau-kinderfeestje" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          Cadeau voor een kinderfeestje <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/wenslijst" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          Maak een wenslijst voor de jarige <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </section>

      <Faq items={FAQ} className="mt-12" />
    </div>
  );
}
