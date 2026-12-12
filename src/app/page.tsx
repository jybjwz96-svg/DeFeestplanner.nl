import Link from "@/components/SmartLink";
import { SearchPill } from "@/components/home/SearchPill";
import { ArrowRight } from "lucide-react";
import { listPartyTypes } from "@/lib/db/catalog";
import { PHOTO_STYLES, unsplash } from "@/data/styles";
import { PartyVisual } from "@/components/Visuals";
import { LazyImg } from "@/components/LazyImg";
import { UpcomingOccasions } from "@/components/home/UpcomingOccasions";
import { SeasonShopBlock } from "@/components/home/SeasonShopBlock";
import type { Metadata } from "next";
import { JsonLd, siteLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { InvitationTeaser } from "@/components/invitation/InvitationTeaser";
import { popularNow } from "@/lib/seasonal";
import { GUIDES } from "@/data/guides";
import { guideHero } from "@/data/guideMore";

/** Gidsen op de homepage: de meest gezochte eerst. */
const HOME_GUIDES = ["kinderfeestje-organiseren", "verjaardagsfeest-organiseren", "50-jaar-feest-organiseren", "babyshower-organiseren", "hoeveel-eten-en-drinken-per-persoon", "tuinfeest-organiseren", "vrijgezellenfeest-organiseren", "bruiloft-organiseren", "18-jaar-feest-organiseren", "feest-organiseren-checklist"];

/** Twee keer per dag opnieuw opbouwen, zodat de feesten bij het seizoen blijven passen. */
export const revalidate = 43200;

const HOME_FAQ = [
  { q: "Hoe organiseer je een feest?", a: "Begin met de datum, het aantal gasten en de plek. Daarna volgen de uitnodigingen, eten en drinken, versiering en muziek. Kies hierboven je feest: je krijgt meteen een checklist en een takenlijst met wat je wanneer moet doen." },
  { q: "Is De Feestplanners echt gratis?", a: "Ja. Alle checklists, de uitnodigingsmaker, de wenslijst en de aanmeldlijst zijn gratis. Klik je door naar een webwinkel en koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra." },
  { q: "Heb ik een account nodig?", a: "Nee. Je planning wordt bewaard met een eigen link. Die link kun je ook delen met helpers, zodat zij kunnen meekijken of afvinken." },
  { q: "Hoeveel eten en drinken heb ik nodig?", a: "Dat hangt af van het aantal gasten en hoe lang het feest duurt. De rekenhulp 'Hoeveel heb ik nodig?' rekent het voor je uit, en de checklist past alle aantallen aan op jouw aantal gasten." },
  { q: "Voor welke feesten kan ik het gebruiken?", a: "Voor ruim twintig feesten, van kinderfeestje en verjaardag tot babyshower, bruiloft, kerst en buurtfeest. Staat jouw feest er niet bij? Omschrijf het zelf, dan maken wij er een passende planning bij." },
];

/** Op de homepage alleen de meest gebruikte hulpmiddelen; de rest staat op "Alles voor je feest". */
const TOOLS: [string, string, string][] = [
  ["🙋", "/wie-neemt-wat-mee", "Wie neemt wat mee?"],
  ["🧮", "/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?"],
  ["🎁", "/wenslijst", "Wenslijst"],
  ["🎟️", "/lootjes", "Lootjes trekken"],
  ["🍢", "/hapjes", "Hapjes"],
  ["🎲", "/spelletjes", "Spelletjes"],
];

export const metadata: Metadata = {
  title: { absolute: "Feest organiseren? Gratis feestplanner · De Feestplanners" },
  description:
    "Organiseer je feest zonder stress: kies je feest en krijg direct een gratis checklist, takenlijst en planning. Met uitnodiging, wenslijst en aanmeldlijst. Zonder account.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const parties = await listPartyTypes();
  // Wat nu bij het seizoen past staat vooraan (in december dus kerst, niet het zomerfeest).
  const popular = popularNow(parties, new Date(), 9);
  // Telefoon: 5 tegels + "Alle feesten" (3 rijen van 2). Computer: 7 + "Alle feesten" (2 rijen van 4).
  const tiles = popular.slice(0, 7);

  return (
    <>
      {/* KOP: zoals bol en Facebook: zoeken en grote foto's om op te tikken, geen formulier. */}
      <section className="relative overflow-hidden bg-gradient-to-b from-accent-soft/80 via-sand-100/60 to-transparent">
        <div className="container-page pt-5 pb-2 sm:pt-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-dark">Feest organiseren? Gratis feestplanner</p>
          <h1 className="mt-1 text-3xl font-semibold leading-tight sm:text-5xl">
            Wat ga je <span className="italic text-accent">vieren?</span> 🎉
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-soft sm:text-base">Tik op je feest en je checklist staat meteen klaar, met aantallen voor jouw gasten. Gratis en zonder account.</p>
          <div className="mt-4">
            <SearchPill />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {tiles.map((p, i) => (
              <li key={p.slug} className={i >= 5 ? "hidden lg:block" : undefined}>
                <Link href={`/feesten/${p.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:aspect-[16/10]">
                  <PartyVisual theme={p.theme} icon={p.icon} imageUrl={p.imageUrl} name={p.name} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-[1.04]" size="sm" priority={i < 2} defer={i >= 4} sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1813]/85 via-[#1f1813]/40 to-transparent p-2.5 pt-8 text-white sm:p-3.5">
                    <span className="block font-display text-base font-semibold leading-tight sm:text-xl">{p.name}</span>
                    {i === 0 && <span className="mt-1 inline-block rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-dark">Nu populair</span>}
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/feesten" className="grid aspect-[4/3] h-full place-items-center rounded-2xl border-2 border-dashed border-accent/40 bg-white/70 p-3 text-center font-semibold text-accent transition hover:border-accent hover:bg-white sm:aspect-[16/10]">
                <span>
                  <span className="block text-2xl" aria-hidden>
                    ✨
                  </span>
                  Alle {parties.length} feesten
                  <span className="mt-0.5 block text-xs font-normal text-ink-soft">of omschrijf je eigen feest</span>
                </span>
              </Link>
            </li>
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-ink-soft sm:text-sm">
            <span>✅ 100% gratis</span>
            <span>🔓 Geen account nodig</span>
            <span>📋 Checklist + takenlijst</span>
          </p>
        </div>
      </section>

      {/* UITNODIGING: opvallend, met een echte kaart als voorbeeld */}
      <section className="container-page pt-6 sm:pt-10">
        <InvitationTeaser />
      </section>

      <JsonLd data={siteLd()} />


      <UpcomingOccasions />

      <SeasonShopBlock />

      {/* GIDSEN: veegrij met sfeerfoto's; elke gids bundelt tips, hapjes, spelletjes en cadeaus */}
      <section className="cv-auto container-page pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Feestgidsen</h2>
            <p className="mt-1 text-sm text-ink-soft">Alles over jouw feest op één pagina: stappenplan, voorbeelden, hapjes, spelletjes en cadeaus.</p>
          </div>
          <Link href="/gidsen" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            Alle gidsen <ArrowRight className="inline h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {HOME_GUIDES.map((slug) => GUIDES.find((g) => g.slug === slug))
            .filter((g): g is (typeof GUIDES)[number] => !!g)
            .map((g) => {
              const ph = guideHero(g, 400);
              return (
                <Link key={g.slug} href={`/gidsen/${g.slug}`} className="card group relative h-44 w-40 shrink-0 snap-start overflow-hidden sm:h-56 sm:w-52">
                  {ph && <LazyImg src={ph.src.replace(/&q=\d+/, "&h=500&q=55")} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1813]/90 to-transparent p-3 pt-12 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">📖 Gids</p>
                    <p className="font-display text-base font-semibold leading-tight">{g.short}</p>
                  </div>
                </Link>
              );
            })}
        </div>
      </section>

      {/* HULPMIDDELEN: compacte tegels, drie per rij op de telefoon (minder scrollen) */}
      <section className="cv-auto container-page pt-12">
        <h2 className="text-2xl font-semibold sm:text-3xl">Handig voor je feest</h2>
        <p className="mt-1 text-sm text-ink-soft">Gratis feesthulpjes, los te gebruiken of bij je planning.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5 lg:grid-cols-6">
          {TOOLS.map(([emoji, href, label]) => (
            <Link key={href} href={href} className="card flex flex-col items-center gap-1.5 px-1.5 py-3 text-center text-xs font-semibold leading-tight hover:text-accent sm:flex-row sm:gap-2.5 sm:px-3.5 sm:text-left sm:text-sm">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand-100 text-xl" aria-hidden>
                {emoji}
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
        <Link href="/alles-voor-je-feest" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
          Alle feesthulpjes (cocktails, verkleden, teksten en meer) <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* INSPIRATIE: veegrij met sfeerfoto's per stijl */}
      <section className="cv-auto container-page pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Inspiratie voor de sfeer</h2>
            <p className="mt-1 text-sm text-ink-soft">Kies een stijl en zie versiering, hapjes en kleding die erbij passen.</p>
          </div>
          <Link href="/inspiratie" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            Alle stijlen <ArrowRight className="inline h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {PHOTO_STYLES().slice(0, 10).map((st) => (
            <Link key={st.id} href={`/inspiratie/${st.id}`} className="card group relative h-40 w-32 shrink-0 snap-start overflow-hidden sm:h-56 sm:w-44">
              <LazyImg src={unsplash(st.photos[0].id, 256, 358).replace("q=70", "q=60")} srcSet={`${unsplash(st.photos[0].id, 256, 358).replace("q=70", "q=60")} 256w, ${unsplash(st.photos[0].id, 352, 492).replace("q=70", "q=60")} 352w`} sizes="(min-width: 640px) 176px, 128px" alt={st.photos[0].alt} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1813]/85 to-transparent p-2.5 pt-10 text-white">
                <p className="font-display text-base font-semibold leading-tight">{st.name}</p>
                <span className="mt-1.5 flex gap-1" aria-hidden>
                  {st.palette.map((c) => (
                    <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-white/60" style={{ background: c }} />
                  ))}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="hoe-werkt-het" className="cv-auto container-page scroll-mt-20 py-12">
        <Faq items={HOME_FAQ} />
      </section>
    </>
  );
}
