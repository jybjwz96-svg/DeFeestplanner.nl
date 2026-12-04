import Link from "next/link";
import { PartyButton } from "@/components/PartyButton";
import { QuickStart } from "@/components/QuickStart";
import {
  ArrowRight,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  ExternalLink,
  FileDown,
  HandHelping,
  ListChecks,
  MessageSquareText,
  Palette,
  Sparkles,
  SquareCheckBig,
  Users,
  Wand2,
} from "lucide-react";
import { getPartyType, listArticles, listPartyTypes } from "@/lib/db/catalog";
import { generateProposal } from "@/lib/planner/generate";
import { HERO_PHOTO, PHOTO_STYLES, STYLES, unsplash, unsplashSrcSet } from "@/data/styles";
import { PartyCard } from "@/components/PartyCard";
import { UpcomingOccasions } from "@/components/home/UpcomingOccasions";
import { JsonLd, siteLd } from "@/components/JsonLd";

export default async function HomePage() {
  const parties = await listPartyTypes();
  const popular = ["zomerfeest", "verjaardagsfeest", "kinderfeest", "bruiloft", "buurtfeest", "kerstfeest"]
    .map((s) => parties.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => !!p);

  // Live voorbeeld uit de planner: zomerfeest voor 50 gasten in de tuin
  const zomer = await getPartyType("zomerfeest");
  const voorbeeld = generateProposal(
    { partyType: "zomerfeest", name: "Zomerfeest", description: "", date: null, guests: 50, location: "buiten", areaM2: null, style: "ibiza", wishes: "" },
    zomer,
    await listArticles(),
  );
  const needed = voorbeeld.lines.filter((l) => l.status !== "niet_nodig").length;

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={unsplash(HERO_PHOTO.id, 2000)} srcSet={unsplashSrcSet(unsplash(HERO_PHOTO.id, 2000))} sizes="100vw" alt={HERO_PHOTO.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1f1813]/85 via-[#1f1813]/55 to-[#1f1813]/10" />
        <div className="container-page grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:py-32">
          <div className="animate-fade-up space-y-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F2B796]">Jouw persoonlijke feestassistent</p>
            <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Jouw feest.
              <br />
              <span className="italic text-[#F2B796]">Onze planning.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-white/85">Van een gezellig tuinfeest tot een compleet themafeest. Wij helpen je alles te regelen.</p>
            <PartyButton />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/feesten" className="btn btn-primary px-6 py-3 text-base">
                Kies een standaardfeest <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/eigen-feest" className="btn border border-white/40 bg-white/10 px-6 py-3 text-base text-white backdrop-blur hover:bg-white/20">
                <Wand2 className="h-4 w-4" /> Stel je eigen feest samen
              </Link>
            </div>
            <p className="text-sm text-white/70">
              Gratis · zonder account · je voortgang wordt automatisch bewaard ·{" "}
              <Link href="/welk-feest" className="font-semibold text-white underline underline-offset-2 hover:text-[#F2B796]">
                Twijfel je? Doe de feestkeuzehulp
              </Link>
            </p>
          </div>
          <div className="animate-fade-up hidden justify-self-end [animation-delay:150ms] lg:block">
            <div className="card w-80 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Voorbeeld · zomerfeest · 50 gasten</p>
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

      <section className="container-page relative z-10 -mt-10 sm:-mt-12">
        <QuickStart parties={parties.map((p) => ({ slug: p.slug, name: p.name, defaultGuests: p.defaultGuests }))} />
      </section>

      <JsonLd data={siteLd()} />
      <UpcomingOccasions />

      {/* POPULAIR */}
      <section className="container-page py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Populaire feesten</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Begin met een compleet uitgewerkt feest</h2>
          </div>
          <Link href="/feesten" className="btn btn-secondary self-start sm:self-auto">
            Alle {parties.length} feesten <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <PartyCard key={p.slug} party={p} />
          ))}
        </div>
      </section>

      {/* HOE WERKT HET */}
      <section id="hoe-werkt-het" className="scroll-mt-20 bg-sand-100/70 py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Hoe werkt DeFeestplanner?</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">In een paar minuten een complete planning</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Sparkles, t: "Kies je feest", d: "Start met één van de tien standaardfeesten of omschrijf je eigen idee in gewone woorden." },
              { icon: Palette, t: "Kies gasten en stijl", d: "Aantal gasten, locatie en feeststijl. De lijst en de aantallen passen zich direct aan." },
              { icon: SquareCheckBig, t: "Vink af en kies", d: "Per artikel: heb ik al, kopen, huren of niet nodig. Zelf iets toevoegen kan ook." },
              { icon: CalendarClock, t: "Plan en deel", d: "Tijdlijn en takenlijst rond je feestdatum. Deel een link met helpers en download alles als PDF." },
            ].map((s, i) => (
              <li key={s.t} className="card relative p-6">
                <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-sand-200">{i + 1}</span>
                <s.icon className="h-7 w-7 text-accent" strokeWidth={1.6} />
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* STIJLEN */}
      <section className="container-page py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Inspiratie</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Kies een stijl die bij je past</h2>
            <p className="mt-2 max-w-xl text-ink-soft">Je feeststijl bepaalt kleuren, decoratie-aanbevelingen en de inspiratie bij je planning.</p>
          </div>
          <Link href="/inspiratie" className="btn btn-secondary self-start sm:self-auto">
            Alle {STYLES.length} stijlen <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {PHOTO_STYLES().slice(0, 7).map((s, i) => (
            <Link
              key={s.id}
              href={`/inspiratie#${s.id}`}
              className={`group relative overflow-hidden rounded-[var(--radius-card)] ${i === 0 ? "col-span-2 row-span-2" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={unsplash(s.photos[0].id, i === 0 ? 900 : 500, i === 0 ? 700 : 380)} alt={s.photos[0].alt} className={`w-full object-cover transition duration-700 group-hover:scale-105 ${i === 0 ? "h-full min-h-72" : "h-44"}`} loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-display text-xl font-semibold">{s.name}</p>
                <p className="text-sm text-white/80">{s.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ALLES VOOR JE FEEST */}
      <section className="container-page pb-20">
        <p className="eyebrow">Handig voor je feest</p>
        <h2 className="mt-2 mb-6 text-3xl font-semibold sm:text-4xl">Nog meer ideeën en hulp</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/welk-feest", title: "Welk feest past bij mij?", text: "Drie korte vragen en je krijgt een feest en stijl die bij je passen." },
            { href: "/lootjes", title: "Lootjes trekken", text: "Voor Sinterklaas of Kerst: iedereen krijgt een eigen WhatsApp-linkje." },
            { href: "/spelletjes", title: "Spelletjes en activiteiten", text: "Van koekhappen tot pubquiz, met uitleg en wat je nodig hebt." },
            { href: "/bingo", title: "Feestbingo om te printen", text: "Unieke bingokaarten voor Kerst, Sinterklaas, babyshower of bruiloft." },
            { href: "/verkleden", title: "Verkleedideeën", text: "Jaren 80, Halloween, Oranje of Gatsby: outfits van wat je thuis hebt." },
            { href: "/teksten", title: "Hulp bij teksten", text: "Een Sinterklaasgedicht, kaartversje of speech, in een paar tellen geschreven." },
            { href: "/traktaties", title: "Traktatie-ideeën", text: "Makkelijke en gezonde traktaties voor op school of de opvang." },
            { href: "/bedankkaartje", title: "Bedankkaartje maken", text: "Bedank je gasten na het feest met een mooi kaartje." },
            { href: "/wenslijst", title: "Wenslijst maken", text: "Gasten strepen af wat ze kopen, zo komen er geen dubbele cadeaus." },
            { href: "/aanbiedingen", title: "Shoppen per feest", text: "Decoratie, lichtjes en spelletjes die bij jouw feest passen, met één klik naar de webshop." },
            { href: "/locatie-huren", title: "Locatie huren in de buurt", text: "Zaal, partycentrum, restaurant of boerderij: vind wat past in jouw woonplaats." },
            { href: "/hapjes", title: "Hapjes per feest", text: "Van bladerdeeg-kerstboompjes tot een Hollandse borrelplank met bitterballen." },
            { href: "/cocktails", title: "Cocktails en mocktails", text: "Drankjes per feest, voor een hele groep en ook alcoholvrij." },
            { href: "/alles-voor-je-feest", title: "Alles voor je feest", text: "Per onderwerp de juiste winkels en diensten: van versiering tot verhuur." },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card group p-6 transition hover:-translate-y-0.5">
              <p className="font-display text-xl font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-ink-soft">{c.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                Bekijk <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* VOORDELEN */}
      <section className="bg-ink py-20 text-sand-50">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F2B796]">Waarom DeFeestplanner</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Alles wat je nodig hebt, niets wat je vergeet</h2>
          </div>
          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Calculator, t: "Aantallen automatisch berekend", d: "Hoeveel stoelen, glazen, tenten of vlees? Berekend op je gasten, met uitleg hoe." },
              { icon: ListChecks, t: "Jij bepaalt wat nodig is", d: "Vink aan, zet uit, geef aan wat je al hebt en wat je koopt of huurt." },
              { icon: ExternalLink, t: "Direct naar de webshop", d: "Bij elk artikel een link om het te vinden bij Bol.com of Amazon." },
              { icon: HandHelping, t: "Samen regelen", d: "Deel een helperlink: vrienden vinken af en zetten taken op hun naam." },
              { icon: FileDown, t: "PDF en printen", d: "Download je hele planning als PDF of print je checklist en boodschappenlijst." },
              { icon: Users, t: "Zonder account", d: "Je voortgang wordt automatisch bewaard. Inloggen is niet nodig." },
            ].map((b) => (
              <li key={b.t} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10">
                  <b.icon className="h-5 w-5 text-[#F2B796]" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal">{b.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-sand-300">{b.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="card relative overflow-hidden bg-[linear-gradient(120deg,#f6e1d4,#fcfaf6_55%,#e3eadb)] px-6 py-14 text-center sm:px-12">
          <ClipboardCheck className="mx-auto h-10 w-10 text-accent" strokeWidth={1.5} />
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold sm:text-4xl">Klaar om je feest te plannen?</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">Binnen een paar minuten heb je een complete checklist, takenlijst en tijdlijn. Gratis en zonder account.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/feesten" className="btn btn-primary px-6 py-3 text-base">
              Start met plannen <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/eigen-feest" className="btn btn-secondary px-6 py-3 text-base">
              <MessageSquareText className="h-4 w-4" /> Eigen feest omschrijven
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
