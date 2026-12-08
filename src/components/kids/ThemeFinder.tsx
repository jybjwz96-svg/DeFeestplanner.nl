"use client";

import { useMemo, useState } from "react";
import Link from "@/components/SmartLink";
import { X } from "lucide-react";
import { AGE_BANDS, KIDS_TAGS, type KidsTag } from "@/data/kidsThemeMeta";

export interface FinderTheme {
  slug: string;
  href: string;
  short: string;
  emoji: string;
  group: string;
  age: [number, number];
  tags: KidsTag[];
  photo: { src: string; alt: string } | null;
}

/** Aantal tegels dat je ziet voordat je op "Toon alle" drukt. */
const FIRST = 8;

const chip = (on: boolean) =>
  `shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-accent bg-accent text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;

/**
 * Thema's filteren op leeftijd, soort feest en groep. Filteren gebeurt in de pagina zelf,
 * zonder nieuwe webadressen (zo ontstaan er geen dubbele pagina's in Google).
 * Zonder filter staan alle thema's er, dus Google ziet alle links.
 */
export function ThemeFinder({ themes, groups }: { themes: FinderTheme[]; groups: string[] }) {
  const [band, setBand] = useState<string | null>(null);
  const [tag, setTag] = useState<KidsTag | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  // Zonder filter tonen we eerst een rij; de rest staat wel in de pagina (voor Google), maar ingeklapt.
  const [showAll, setShowAll] = useState(false);

  const list = useMemo(() => {
    const b = AGE_BANDS.find((x) => x.slug === band);
    return themes.filter((t) => (!b || (t.age[0] <= b.max && t.age[1] >= b.min)) && (!tag || t.tags.includes(tag)) && (!group || t.group === group));
  }, [themes, band, tag, group]);
  const any = band || tag || group;

  return (
    <div>
      <div className="space-y-2" role="group" aria-label="Filter de thema's">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="self-center pr-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Leeftijd</span>
          {AGE_BANDS.map((b) => (
            <button key={b.slug} type="button" className={chip(band === b.slug)} aria-pressed={band === b.slug} onClick={() => setBand(band === b.slug ? null : b.slug)}>
              {b.label}
            </button>
          ))}
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="self-center pr-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Soort</span>
          {KIDS_TAGS.map((t) => (
            <button key={t.id} type="button" className={chip(tag === t.id)} aria-pressed={tag === t.id} onClick={() => setTag(tag === t.id ? null : t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="self-center pr-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Groep</span>
          {groups.map((g) => (
            <button key={g} type="button" className={chip(group === g)} aria-pressed={group === g} onClick={() => setGroup(group === g ? null : g)}>
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm text-ink-soft" aria-live="polite">
        <span>
          {list.length} {list.length === 1 ? "thema" : "thema's"}
        </span>
        {any && (
          <button type="button" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline" onClick={() => (setBand(null), setTag(null), setGroup(null))}>
            <X className="h-4 w-4" /> Wis filters
          </button>
        )}
      </div>

      {list.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((t, n) => (
            <li key={t.slug} className={!any && !showAll && n >= FIRST ? "hidden" : undefined}>
              <Link href={t.href} className="card block h-full overflow-hidden transition hover:-translate-y-0.5">
                {t.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.photo.src} alt={t.photo.alt} loading="lazy" className="h-24 w-full object-cover sm:h-28" />
                )}
                <span className="block px-3 pt-2 text-sm font-semibold leading-tight">
                  <span aria-hidden>{t.emoji}</span> {t.short}
                </span>
                <span className="block px-3 pb-2.5 pt-0.5 text-xs text-ink-muted">{t.age[0] === t.age[1] ? `${t.age[0]}+ jaar` : `${t.age[0]}-${t.age[1]} jaar`}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {list.length > 0 && !any && !showAll && list.length > FIRST && (
        <button type="button" className="btn btn-secondary mt-4 w-full sm:w-auto" onClick={() => setShowAll(true)}>
          Toon alle {list.length} thema&apos;s
        </button>
      )}
      {!list.length && (
        <p className="mt-4 rounded-2xl bg-sand-50 p-4 text-sm text-ink-soft">Geen thema gevonden met deze filters. Probeer een filter minder.</p>
      )}
    </div>
  );
}
