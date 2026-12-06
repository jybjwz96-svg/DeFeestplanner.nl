import Link from "@/components/SmartLink";
import { QuickStart } from "@/components/QuickStart";
import { ArrowRight, CalendarClock, Sparkles, SquareCheckBig, Wand2 } from "lucide-react";
import { getPartyType, listArticles, listPartyTypes } from "@/lib/db/catalog";
import { generateProposal } from "@/lib/planner/generate";
import { HERO_PHOTO, unsplash, unsplashSrcSet } from "@/data/styles";
import { PartyVisual } from "@/components/Visuals";
import { UpcomingOccasions } from "@/components/home/UpcomingOccasions";
import { SeasonShopBlock } from "@/components/home/SeasonShopBlock";
import type { Metadata } from "next";
import { JsonLd, siteLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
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

export const metadata: Metadata = {
  title: { absolute: "Feest organiseren? Gratis feestplanner met checklist · De Feestplanners" },
  description:
    "Organiseer je feest zonder stress: kies je feest en krijg direct een gratis checklist, takenlijst en planning. Met uitnodiging, wenslijst en aanmeldlijst. Zonder account.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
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
        <img src={unsplash(HERO_PHOTO.id, 1600).replace("q=70", "q=55")} srcSet={unsplashSrcSet(unsplash(HERO_PHOTO.id, 1600).replace("q=70", "q=55"), [480, 800, 1200, 1600, 2000])} sizes="100vw" alt={HERO_PHOTO.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1f1813]/85 via-[#1f1813]/60 to-[#1f1813]/20" />
        <div className="container-page grid items-center gap-10 pt-8 pb-8 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="animate-fade-up space-y-4 text-white sm:space-y-5">
            <h1 className="text-3xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              <span className="mb-3 block font-sans text-sm font-semibold uppercase tracking-wider text-white/75">Feest organiseren? Gratis feestplanner</span>
              Jouw feest.
              <br />
              <span className="italic text-[#F2B796]">Onze planning.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">Een complete checklist, takenlijst en ideeën voor je feest. Gratis en zonder account.</p>
            <div>
              <a href="#snelstart" className="btn btn-primary px-6 py-3 text-base sm:px-7 sm:py-3.5">
                Begin met plannen <ArrowRight className="h-4 w-4" />
              </a>
            </div>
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
            <div className="card w-80 p-5">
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
            </div>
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
            <Link key={p.slug} href={`/feesten/${p.slug}`} className={`card group w-36 shrink-0 snap-start overflow-hidden transition hover:-translate-y-0.5 sm:w-auto ${i >= 6 ? "sm:hidden" : ""}`}>
              <PartyVisual theme={p.theme} icon={p.icon} imageUrl={p.imageUrl} name={p.name} className="h-20 sm:h-40" size="sm" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 150px" />
              <div className="p-2.5 sm:p-4">
                <p className="font-display text-sm font-semibold leading-tight sm:text-xl">{p.name}</p>
                <p className="mt-0.5 hidden text-sm text-ink-soft sm:block">{p.tagline}</p>
              </div>
            </Link>
          ))}
          <Link href="/feesten" className="card grid w-36 shrink-0 snap-start place-items-center p-3 text-center text-sm font-semibold text-accent sm:hidden">
            <span>
              Alle {parties.length} feesten <ArrowRight className="mx-auto mt-1 h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      <section id="snelstart" className="container-page scroll-mt-24 pt-6 sm:pt-10">
        <QuickStart parties={seasonalOrder(parties).map((p) => ({ slug: p.slug, name: p.name, defaultGuests: p.defaultGuests }))} />
      </section>

      <JsonLd data={siteLd()} />


      <UpcomingOccasions />

      <SeasonShopBlock />

      {/* HULPMIDDELEN: kleine tegels in plaats van grote kaarten */}
      <section className="container-page pt-12">
        <h2 className="text-2xl font-semibold sm:text-3xl">Handig voor je feest</h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ["✉️", "/uitnodiging", "Uitnodiging maken"],
            ["🙋", "/wie-neemt-wat-mee", "Wie neemt wat mee?"],
            ["🧮", "/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?"],
            ["🎁", "/wenslijst", "Wenslijst"],
            ["🎟️", "/lootjes", "Lootjes trekken"],
            ["🎲", "/spelletjes", "Spelletjes"],
            ["🍢", "/hapjes", "Hapjes"],
            ["🍹", "/cocktails", "Cocktails"],
            ["🎭", "/verkleden", "Verkleedideeën"],
            ["✍️", "/teksten", "Hulp bij teksten"],
            ["📍", "/locatie-huren", "Locatie en uitjes"],
            ["🦖", "/kinderfeest-thema", "Kinderfeest-thema's"],
            ["🎀", "/cadeau-ideeen", "Cadeau-ideeën"],
            ["🥂", "/feestdagen-thuis", "Feestdagen thuis"],
            ["📖", "/gidsen", "Gidsen"],
          ].map(([emoji, href, label]) => (
            <Link key={href} href={href} className="card flex items-center gap-2.5 px-3.5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:text-accent">
              <span className="text-xl" aria-hidden>
                {emoji}
              </span>
              <span className="leading-tight">{label}</span>
            </Link>
          ))}
        </div>
        <Link href="/alles-voor-je-feest" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
          Alles voor je feest <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* HOE WERKT HET: kort */}
      <section id="hoe-werkt-het" className="container-page scroll-mt-20 py-12">
        <div className="rounded-[var(--radius-card)] bg-sand-100/70 p-5 sm:p-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">Zo werkt het</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Sparkles, t: "Kies je feest", d: "Een standaardfeest of je eigen idee." },
              { icon: SquareCheckBig, t: "Vink af", d: "Aantallen passen zich aan je gasten aan." },
              { icon: CalendarClock, t: "Plan en deel", d: "Takenlijst, tijdlijn en een link voor helpers." },
            ].map((x, i) => (
              <li key={x.t} className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white font-semibold text-accent">{i + 1}</span>
                <span>
                  <span className="block font-semibold">{x.t}</span>
                  <span className="block text-sm text-ink-soft">{x.d}</span>
                </span>
              </li>
            ))}
          </ol>
          <a href="#snelstart" className="btn btn-primary mt-5">
            Begin met plannen <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <Faq items={HOME_FAQ} className="mt-12" />
      </section>
    </>
  );
}
