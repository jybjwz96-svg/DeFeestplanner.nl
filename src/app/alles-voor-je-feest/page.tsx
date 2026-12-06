import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, ExternalLink, Gift, Info, Mail, PartyPopper, Search, Sparkles, Truck, UtensilsCrossed } from "lucide-react";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";
import { ADULT_NOTICE, SERVICE_SEARCHES, type Shop, type ShopTopic, serviceSearchUrl, shopHomeUrl, shopsForTopic } from "@/lib/shops";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";

export const metadata: Metadata = {
  title: "Alles voor je feest: versiering, huren en catering",
  description: "Uitnodigen, versieren, eten en drinken, huren, entertainment en cadeaus: per onderwerp tips en de juiste winkels en diensten op één plek.",
  alternates: { canonical: "/alles-voor-je-feest" },
};

const REL = "noopener noreferrer nofollow sponsored";

type Section = {
  topic: ShopTopic | "eten-drinken";
  title: string;
  icon: typeof Mail;
  intro: string;
  internal: { href: string; label: string }[];
  topics: ShopTopic[];
  generic?: { label: string; query: string };
};

const SECTIONS: Section[] = [
  {
    topic: "uitnodigen",
    title: "Uitnodigen",
    icon: Mail,
    intro: "Maak gratis een uitnodiging in de stijl van je feest en deel hem via WhatsApp. Liever een echte kaart op de mat? Laat hem drukken.",
    internal: [{ href: "/uitnodiging", label: "Uitnodiging maken" }],
    topics: ["uitnodigen"],
  },
  {
    topic: "versieren",
    title: "Versieren",
    icon: Sparkles,
    intro: "Ballonnen, slingers, lichtjes en tafeldecoratie. Kies eerst een feeststijl, dan passen kleuren en decoratie bij elkaar.",
    internal: [
      { href: "/inspiratie", label: "Feeststijlen bekijken" },
    ],
    topics: ["versieren"],
    generic: { label: "feestdecoratie", query: "feestdecoratie" },
  },
  {
    topic: "eten-drinken",
    title: "Eten en drinken",
    icon: UtensilsCrossed,
    intro: "Hapjes, taart, drankjes en ijs. De planner rekent uit hoeveel je nodig hebt voor jouw aantal gasten.",
    internal: [{ href: "/cocktails", label: "Cocktails en mocktails" }],
    topics: ["eten", "drinken"],
  },
  {
    topic: "huren",
    title: "Huren",
    icon: Truck,
    intro: "Partytent, tafels en stoelen, glazen of een geluidsset: huren scheelt opslagruimte. Vraag een paar verhuurders in de buurt om een offerte en reserveer op tijd.",
    internal: [],
    topics: ["huren"],
  },
  {
    topic: "entertainment",
    title: "Entertainment",
    icon: PartyPopper,
    intro: "Muziek, spelletjes, een fotograaf of een springkussen. Vergelijk een paar aanbieders in je eigen regio.",
    internal: [{ href: "/inspiratie", label: "Ideeën voor activiteiten" }],
    topics: ["entertainment"],
    generic: { label: "partyspellen", query: "partyspel" },
  },
  {
    topic: "cadeaus",
    title: "Cadeaus",
    icon: Gift,
    intro: "Maak een wenslijst en deel hem met je gasten. Zij strepen af wat ze kopen, zo komen er geen dubbele cadeaus.",
    internal: [{ href: "/wenslijst", label: "Wenslijst maken" }],
    topics: ["cadeaus"],
    generic: { label: "cadeau ideeën", query: "cadeau" },
  },
];

function ShopLink({ shop }: { shop: Shop }) {
  return (
    <a href={shopHomeUrl(shop)} target="_blank" rel={REL} className="flex items-start gap-3 rounded-2xl border border-sand-200 bg-white p-3 transition hover:border-accent">
      <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {shop.name}
          {shop.adult && <span className="rounded bg-sand-100 px-1 text-[10px] font-semibold">18+</span>}
        </span>
        <span className="block text-xs text-ink-soft">{shop.blurb}</span>
      </span>
    </a>
  );
}

export default function HubPage() {
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Alles voor je feest</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Alles voor je feest op één plek</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Per onderwerp korte tips en de winkels en diensten die je nodig hebt. Begin met je planning: dan weet je precies wat je moet regelen.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/feesten" className="btn btn-primary">
          Start met plannen <ArrowRight className="h-4 w-4" />
        </Link>
        <nav aria-label="Onderwerpen" className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.topic} href={`#${s.topic}`} className="chip">
              {s.title}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((s) => {
          const shops = [...new Map(s.topics.flatMap((t) => shopsForTopic(t)).map((x) => [x.id, x])).values()];
          const services = SERVICE_SEARCHES.filter((x) => s.topics.includes(x.topic));
          const hasAdult = shops.some((x) => x.adult);
          return (
            <section key={s.topic} id={s.topic} className="card scroll-mt-24 p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-2xl font-semibold">
                <s.icon className="h-5 w-5 text-accent" /> {s.title}
              </h2>
              <p className="mt-2 max-w-2xl text-ink-soft">{s.intro}</p>
              {s.internal.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.internal.map((l) => (
                    <Link key={l.href + l.label} href={l.href} className="btn btn-secondary btn-sm">
                      {l.label} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              )}
              {hasAdult && (
                <p className="mt-4 flex items-start gap-2 text-sm text-accent-dark">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" /> {ADULT_NOTICE}
                </p>
              )}
              {shops.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {shops.map((x) => (
                    <ShopLink key={x.id} shop={x} />
                  ))}
                </div>
              )}
              {s.generic && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {PROVIDERS.map((p) => (
                    <a key={p.id} href={affiliateUrl(p.search(s.generic!.query), p.id)} target="_blank" rel={REL} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink">
                      <Search className="h-3 w-3" /> Zoek {s.generic!.label} bij {p.name}
                    </a>
                  ))}
                </div>
              )}
              {services.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Zoek in je buurt</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {services.map((x) => (
                      <a key={x.id} href={serviceSearchUrl(x.query)} target="_blank" rel="noopener noreferrer nofollow" className="chip">
                        <Search className="h-3 w-3" /> {x.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <p className="mt-10 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {AFFILIATE_DISCLAIMER} We noemen geen prijzen en geven geen garantie op beschikbaarheid. Bij diensten zoals verhuur, DJ en fotograaf tonen we bewust geen vaste bedrijven: vergelijk zelf een paar aanbieders in je regio.
      </p>
    </div>
  );
}
