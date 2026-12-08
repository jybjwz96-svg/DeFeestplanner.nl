"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/SmartLink";
import { ArrowRight, Check, Mail, Shirt, Sparkles } from "lucide-react";
import { AGE_BANDS } from "@/data/kidsThemeMeta";

export interface PickerTheme {
  slug: string;
  href: string;
  short: string;
  emoji: string;
  group: string;
  age: [number, number];
  /** Feeststijl voor de checklist en de uitnodiging. */
  invite: string;
  costumeHref: string | null;
  costumeLabel: string | null;
}

const chip = (on: boolean) =>
  `shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-accent bg-accent text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;

/** Checklist van het kinderfeest met de themaspullen en de passende feeststijl erbij. */
const checklistHref = (t: PickerTheme) => `/feesten/kinderfeest?thema=${t.slug}&stijl=${t.invite}#checklist`;

/**
 * Op de kinderfeestpagina: kies leeftijd en thema, en zet de themaspullen in je checklist.
 * Daaronder de snelle links naar alles wat bij het thema hoort (spelletjes, verkleden, uitnodiging).
 */
export function KidsThemePicker({ themes, groups }: { themes: PickerTheme[]; groups: string[] }) {
  const [band, setBand] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [inList, setInList] = useState<string | null>(null);

  // Kom je vanaf een themapagina (?thema=...), dan staat dat thema al gekozen.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const th = q.get("thema");
    if (th && themes.some((t) => t.slug === th)) {
      setSlug(th);
      setInList(th);
    }
  }, [themes]);

  const list = useMemo(() => {
    const b = AGE_BANDS.find((x) => x.slug === band);
    return themes.filter((t) => !b || (t.age[0] <= b.max && t.age[1] >= b.min));
  }, [themes, band]);
  const chosen = themes.find((t) => t.slug === slug) ?? null;
  const ageText = (t: PickerTheme) => (t.age[0] === t.age[1] ? `${t.age[0]}+ jaar` : `${t.age[0]}-${t.age[1]} jaar`);

  return (
    <div className="mt-4 rounded-2xl border border-sand-200 bg-white/80 p-4">
      <p className="flex items-center gap-1.5 text-sm font-semibold">
        <Sparkles className="h-4 w-4 text-accent" /> Kies leeftijd en thema
      </p>
      <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Leeftijd">
        <button type="button" className={chip(band === null)} onClick={() => setBand(null)} aria-pressed={band === null}>
          Alle leeftijden
        </button>
        {AGE_BANDS.map((b) => (
          <button key={b.slug} type="button" className={chip(band === b.slug)} onClick={() => setBand(b.slug)} aria-pressed={band === b.slug}>
            {b.label}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="kids-thema">
        Thema
      </label>
      <select id="kids-thema" className="input mt-2" value={chosen && list.includes(chosen) ? slug : ""} onChange={(e) => setSlug(e.target.value)}>
        <option value="">Kies een thema ({list.length})</option>
        {groups.map((g) => {
          const items = list.filter((t) => t.group === g);
          return items.length ? (
            <optgroup key={g} label={g}>
              {items.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.emoji} {t.short} ({ageText(t)})
                </option>
              ))}
            </optgroup>
          ) : null;
        })}
      </select>

      {chosen && (
        <div className="mt-3 space-y-2">
          {inList === chosen.slug ? (
            <p className="flex items-center gap-1.5 rounded-xl bg-sage-soft px-3 py-2 text-sm font-semibold text-sage">
              <Check className="h-4 w-4" /> De spullen voor het {chosen.short.toLowerCase()} staan in je checklist
            </p>
          ) : (
            // Gewone link (geen SmartLink): de pagina laadt opnieuw, zodat de checklist de themaspullen toevoegt.
            <a href={checklistHref(chosen)} className="btn btn-primary w-full">
              <Check className="h-4 w-4" /> Zet de themaspullen in mijn checklist
            </a>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Link href={chosen.href} className="btn btn-secondary btn-sm justify-between">
              <span>
                {chosen.emoji} Ideeën, spelletjes en uitdelen
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {chosen.costumeHref && (
              <Link href={chosen.costumeHref} className="btn btn-secondary btn-sm justify-between">
                <span className="flex items-center gap-1.5">
                  <Shirt className="h-3.5 w-3.5" /> {chosen.costumeLabel ?? "Verkleden"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link href={`/uitnodiging?feest=kinderfeest&stijl=${chosen.invite}`} className="btn btn-secondary btn-sm justify-between">
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Uitnodiging in dit thema
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/kinderfeest-thema" className="font-semibold text-accent hover:underline">
          Alle {themes.length} thema&apos;s met foto&apos;s →
        </Link>
        <Link href="/kinderfeestjes" className="font-semibold text-accent hover:underline">
          Ideeën per leeftijd →
        </Link>
      </p>
    </div>
  );
}
