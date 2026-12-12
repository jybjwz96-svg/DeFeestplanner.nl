import Link from "@/components/SmartLink";
import { QuickStart } from "@/components/QuickStart";
import { ArrowRight, Check, SquareCheckBig, Wand2 } from "lucide-react";
import { getPartyType, listArticles, listPartyTypes } from "@/lib/db/catalog";
import { generateProposal } from "@/lib/planner/generate";
import { HERO_PHOTO, PHOTO_STYLES, unsplash, unsplashSrcSet } from "@/data/styles";
import { PartyVisual } from "@/components/Visuals";
import { LazyImg } from "@/components/LazyImg";
import { UpcomingOccasions } from "@/components/home/UpcomingOccasions";
import { SeasonShopBlock } from "@/components/home/SeasonShopBlock";
import type { Metadata } from "next";
import { JsonLd, siteLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { InvitationTeaser } from "@/components/invitation/InvitationTeaser";
import { popularNow, seasonalOrder } from "@/lib/seasonal";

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
  // Kopfoto: op de telefoon een kleine versie (640 px breed), de donkere laag erover verbergt het verschil.
  const heroUrl = unsplash(HERO_PHOTO.id, 1600).replace("q=70", "q=40");
  const heroSrcSet = unsplashSrcSet(heroUrl, [480, 640, 800, 1200, 1600, 2000]);
  const parties = await listPartyTypes();
  // Wat nu bij het seizoen past staat vooraan (in december dus kerst, niet het zomerfeest).
  const popular = popularNow(parties, new Date(), 9);

  // Live voorbeeld uit de planner, met het eerste feest dat nu populair is.
  const example = await getPartyType(popular[0]?.slug ?? "verjaardagsfeest");
  const voorbeeld = generateProposal(
    { partyType: example?.slug ?? "verjaardagsfeest", name: example?.name ?? "Feest", description: "", date: null, guests: 40, location: example?.defaultLocation ?? "binnen", areaM2: null, style: example?.styles[0] ?? "modern", wishes: "" },
    example,
    await listArticles(),
  );
  const needed = voorbeeld.lines.filter((l) => l.status !== "niet_nodig").length;

  return (
    <>
      {/* HERO: één duidelijke hoofdknop, de rest als kleine links */}
      <section className="relative isolate overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroUrl} srcSet={heroSrcSet} sizes="(min-width: 640px) 100vw, 220px" alt={HERO_PHOTO.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1f1813]/85 via-[#1f1813]/60 to-[#1f1813]/20" />
        <div className="container-page grid items-center gap-10 pt-8 pb-8 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="animate-fade-up min-w-0 space-y-4 text-white sm:space-y-5">
            <h1 className="text-3xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              <span className="mb-3 block font-sans text-sm font-semibold uppercase tracking-wider text-white/75">Feest organiseren? Gratis feestplanner</span>
              Jouw feest.
              <br />
              <span className="italic text-[#F2B796]">Onze planning.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">Wij rekenen uit wat je nodig hebt en houden bij wat al geregeld is. Gratis en zonder account.</p>
            <ul className="flex flex-wrap gap-1.5 text-xs font-semibold text-white sm:text-sm" aria-label="Waarom De Feestplanners">
              {([["100% gratis", "/over-ons#gratis"], ["Geen account nodig", "/over-ons#geen-account"], [`${parties.length} feesten`, "/feesten"]] as const).map(([t, href]) => (
                <li key={t}>
                  <Link href={href} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25">
                    <Check className="h-3.5 w-3.5 text-[#F2B796]" strokeWidth={3} /> {t} <ArrowRight className="h-3 w-3 opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>
            <div>
              <a href="#snelstart" className="btn btn-primary px-6 py-3 text-base sm:px-7 sm:py-3.5">
                Begin met plannen <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            {/* Telefoon: klein voorbeeld van wat je krijgt (op grote schermen staat het grote kaartje rechts) */}
            <Link href={`/feesten/${example?.slug ?? "verjaardagsfeest"}?gasten=40#checklist`} className="block max-w-sm rounded-2xl bg-white/95 p-3 text-ink shadow-lg transition hover:bg-white lg:hidden" aria-label={`Bekijk de checklist voor een ${example?.name.toLowerCase() ?? "feest"} met 40 gasten`}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Voorbeeld · {example?.name.toLowerCase() ?? "feest"} · 40 gasten</p>
              <ul className="mt-1.5 space-y-1 text-sm">
                {voorbeeld.lines
                  .filter((l) => l.priority === "essentieel")
                  .slice(0, 3)
                  .map((l, i) => (
                    <li key={l.articleSlug} className="flex items-center gap-2">
                      <span className={`grid h-4 w-4 shrink-0 place-items-center rounded border-2 ${i === 0 ? "border-sage bg-sage text-white" : "border-sand-400"}`}>{i === 0 && <Check className="h-2.5 w-2.5" strokeWidth={4} />}</span>
                      <span className={`min-w-0 flex-1 truncate ${i === 0 ? "text-ink-muted line-through" : ""}`}>{l.name}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{l.qty}</span>
                    </li>
                  ))}
              </ul>
              <p className="mt-1.5 text-xs text-ink-muted">
                {needed} artikelen · {voorbeeld.tasks.length} taken, aantallen passend bij je gasten
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                Bekijk deze checklist <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/80">
              <Link href="/eigen-feest" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-[#F2B796]">
                <Wand2 className="h-3.5 w-3.5" /> Eigen feest omschrijven
              </Link>
              <Link href="/welk-feest" className="font-semibold underline underline-offset-2 hover:text-[#F2B796]">
                Twijfel je? Feestkeuzehulp
              </Link>
            </p>
          </div>
          <div className="animate-fade-up hidden justify-self-end [animation-delay:150ms] lg:block">
            <Link href={`/feesten/${example?.slug ?? "verjaardagsfeest"}?gasten=40#checklist`} className="card block w-80 p-5 text-ink transition hover:shadow-[var(--shadow-lift)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Voorbeeld · {example?.name.toLowerCase() ?? "feest"} · 40 gasten</p>
              <ul className="mt-3 space-y-2 text-sm">
                {voorbeeld.lines
                  .filter((l) => l.priority === "essentieel")
                  .slice(0, 4)
                  .map((l, i) => (
                    <li key={l.articleSlug} className="flex items-center gap-2.5">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${i < 2 ? "border-sage bg-sage text-white" : "border-sand-400"}`}>
                        {i < 2 && <SquareCheckBig className="h-3 w-3" />}
                      </span>
                      <span className={`flex-1 truncate ${i < 2 ? "text-ink-muted line-through" : ""}`}>{l.name}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{l.qty}</span>
                    </li>
                  ))}
              </ul>
              <p className="mt-4 border-t border-sand-100 pt-3 text-xs text-ink-muted">
                {needed} artikelen · {voorbeeld.tasks.length} taken · tijdlijn vanaf 8 weken vooraf
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                Bekijk deze checklist <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* FEESTEN: direct onder de kop, zodat je op de telefoon meteen ziet welke feesten er zijn */}
      <section id="feesten-kiezen" className="container-page pt-6 sm:pt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold sm:text-3xl">Kies je feest</h2>
          <Link href="/feesten" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            Alle {parties.length} <ArrowRight className="inline h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-4 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {popular.map((p, i) => (
            <Link key={p.slug} href={`/feesten/${p.slug}`} className={`card group relative w-36 shrink-0 snap-start overflow-hidden sm:w-auto ${i >= 6 ? "sm:hidden" : ""}`}>
              <PartyVisual theme={p.theme} icon={p.icon} imageUrl={p.imageUrl} name={p.name} className="h-32 transition duration-500 group-hover:scale-[1.03] sm:h-52" size="sm" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 150px" defer />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1813]/85 via-[#1f1813]/45 to-transparent p-2.5 pt-10 text-white sm:p-4 sm:pt-16">
                <p className="font-display text-base font-semibold leading-tight sm:text-2xl">{p.name}</p>
                <p className="mt-0.5 hidden text-sm text-white/85 sm:block">{p.tagline}</p>
              </div>
            </Link>
          ))}
          <Link href="/feesten" className="card grid h-32 w-36 shrink-0 snap-start place-items-center bg-accent-soft/50 p-3 text-center text-sm font-semibold text-accent sm:hidden">
            <span>
              Alle {parties.length} feesten <ArrowRight className="mx-auto mt-1 h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      <section id="snelstart" className="container-page scroll-mt-24 pt-6 sm:pt-10">
        <QuickStart parties={seasonalOrder(parties).map((p) => ({ slug: p.slug, name: p.name, defaultGuests: p.defaultGuests }))} />
      </section>

      {/* UITNODIGING: opvallend, met een echte kaart als voorbeeld */}
      <section className="container-page pt-6 sm:pt-10">
        <InvitationTeaser />
      </section>

      <JsonLd data={siteLd()} />


      <UpcomingOccasions />

      <SeasonShopBlock />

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
