import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { COSTUME_THEMES } from "@/data/costumes";
import { TREATS } from "@/data/treats";
import { unsplash } from "@/data/styles";

/** Feesten waar verkleden echt bij hoort: daar tonen we de kostuums meteen bovenaan. */
export const COSTUME_PARTIES = ["themafeest", "carnaval", "koningsdag", "voetbalfeest", "vrijgezellenfeest", "kinderfeest", "tienerfeest"];

export function costumesFor(slug: string) {
  return COSTUME_PARTIES.includes(slug) ? COSTUME_THEMES.filter((t) => t.parties.includes(slug)) : [];
}

export function treatsFor(slug: string) {
  return slug === "kinderfeest" ? TREATS.filter((t) => t.photo).slice(0, 4) : [];
}

/** Op de telefoon een rij om opzij te vegen (scheelt veel scrollen), vanaf tablet een raster. */
export const SWIPE_ROW = "-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0";
export const SWIPE_ITEM = "w-64 shrink-0 snap-start sm:w-auto";

/** Knoppenbalk om op de feestpagina meteen naar het juiste blok te springen. */
export function QuickNav({ items }: { items: { href: string; label: string }[] }) {
  if (items.length < 2) return null;
  return (
    <nav className="no-print flex gap-2 overflow-x-auto pb-1" aria-label="Snel naar">
      {items.map((i) => (
        <a key={i.href} href={i.href} className="shrink-0 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft transition hover:border-accent hover:text-accent">
          {i.label}
        </a>
      ))}
    </nav>
  );
}

/** Verkleedideeën met foto, direct op de feestpagina. */
export function CostumeStrip({ slug }: { slug: string }) {
  const themes = costumesFor(slug);
  if (!themes.length) return null;
  return (
    <section id="verkleden" className="scroll-mt-24">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Verkleden</p>
          <h2 className="mt-1 text-2xl font-semibold sm:mt-2 sm:text-3xl">Kostuums en verkleedideeën</h2>
          <p className="mt-1 hidden text-ink-soft sm:block">Kies een thema; bij elk thema staat wat je thuis al hebt en wat je nog kunt kopen.</p>
        </div>
        <Link href="/verkleden" className="btn btn-secondary btn-sm self-start sm:self-auto">
          Alle verkleedideeën
        </Link>
      </div>
      <div className={`${SWIPE_ROW} sm:grid-cols-2 lg:grid-cols-3`}>
        {themes.map((t) => (
          <Link key={t.id} href={`/verkleden#${t.id}`} className={`card group overflow-hidden transition hover:-translate-y-0.5 ${SWIPE_ITEM}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={unsplash(t.photo.id, 700, 380)} alt={t.photo.alt} className="h-40 w-full object-cover" loading="lazy" />
            <div className="p-4">
              <p className="font-display text-lg font-semibold">
                {t.emoji} {t.name}
              </p>
              <p className="mt-1 text-sm text-ink-soft">{t.intro}</p>
              <p className="mt-2 text-xs text-ink-muted">Outfits: {t.outfits.map((o) => o.name).join(", ")}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Traktatie-ideeën met foto, voor op de kinderfeestpagina. */
export function TreatStrip({ slug }: { slug: string }) {
  const treats = treatsFor(slug);
  if (!treats.length) return null;
  return (
    <section id="traktaties" className="scroll-mt-24">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Trakteren</p>
          <h2 className="mt-1 text-2xl font-semibold sm:mt-2 sm:text-3xl">Traktaties voor school of de opvang</h2>
        </div>
        <Link href="/traktaties" className="btn btn-secondary btn-sm self-start sm:self-auto">
          Alle traktaties <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className={`${SWIPE_ROW} sm:grid-cols-2 lg:grid-cols-4`}>
        {treats.map((t) => (
          <Link key={t.id} href={`/traktaties#${t.id}`} className={`card group overflow-hidden transition hover:-translate-y-0.5 ${SWIPE_ITEM}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={unsplash(t.photo!.id, 600, 360)} alt={t.photo!.alt} className="h-32 w-full object-cover" loading="lazy" />
            <div className="p-4">
              <p className="font-semibold">
                {t.emoji} {t.name}
              </p>
              <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{t.how}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
