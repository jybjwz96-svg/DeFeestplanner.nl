"use client";

import { useState } from "react";
import { Check, ChevronDown, Music, X } from "lucide-react";
import { spotifyUrl, styleMusic } from "@/data/music";
import { STYLES, styleById, unsplash, type PartyStyle } from "@/data/styles";
import { StyleSwatch } from "./StyleSwatch";

/** Kies een feeststijl; bepaalt kleuren, inspiratie en decoratie-aanbevelingen. */
export function StylePicker({ value, onChange, suggested = [] }: { value: string; onChange: (id: string) => void; suggested?: string[] }) {
  const [all, setAll] = useState(false);
  const ordered = [...STYLES].sort((a, b) => Number(suggested.includes(b.id)) - Number(suggested.includes(a.id)));
  // Eerst de passende stijlen en een paar andere; de rest achter "Toon alle stijlen".
  const first = Math.max(4, suggested.length);
  const visible = all ? ordered : ordered.filter((s, i) => i < first || s.id === value);
  return (
    <div>
    <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-4" role="radiogroup" aria-label="Feeststijl">
      {visible.map((s) => {
        const active = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(active ? "" : s.id)}
            className={`group relative w-36 shrink-0 snap-start overflow-hidden rounded-2xl border text-left transition sm:w-auto ${
              active ? "border-accent ring-4 ring-accent/15" : "border-sand-200 hover:border-sand-400"
            }`}
          >
            {s.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={unsplash(s.photos[0].id, 320, 200)} alt="" className="h-20 w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
            ) : (
              <StyleSwatch style={s} className="h-20 w-full transition duration-500 group-hover:scale-105" />
            )}
            <span className="block bg-white px-3 py-2">
              <span className="flex items-center justify-between text-sm font-semibold">
                {s.name}
                {active && <Check className="h-4 w-4 text-accent" />}
              </span>
              <span className="mt-1 flex gap-1">
                {s.palette.map((c) => (
                  <span key={c} className="h-3 w-3 rounded-full ring-1 ring-black/5" style={{ background: c }} />
                ))}
              </span>
            </span>
            {suggested.includes(s.id) && !active && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-ink">Past goed</span>}
          </button>
        );
      })}
    </div>
    {visible.length < ordered.length && (
      <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setAll(true)}>
        <ChevronDown className="h-4 w-4" /> Toon alle {ordered.length} stijlen
      </button>
    )}
    </div>
  );
}

/** Inspiratie van de gekozen stijl: foto's, kleuren en omschrijving. */
export function StyleInspiration({ styleId, onClear }: { styleId: string; onClear?: () => void }) {
  const s: PartyStyle | null = styleById(styleId);
  if (!s) return null;
  const music = styleMusic(s.id);
  return (
    <div className="animate-fade-up overflow-hidden rounded-2xl border border-sand-200" style={{ background: s.palette[0] }}>
      {s.photos.length ? (
        <div className="grid grid-cols-3 gap-1">
          {s.photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={unsplash(p.id, 600, 420)} alt={p.alt} className="h-28 w-full object-cover sm:h-36" loading="lazy" />
          ))}
        </div>
      ) : (
        <StyleSwatch style={s} className="h-24 w-full sm:h-32" />
      )}
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: s.palette[2] }}>
            Stijl: {s.name} · {s.tagline}
          </p>
          <p className="mt-1 text-sm leading-relaxed" style={{ color: s.palette[3] }}>
            {s.description}
          </p>
          {music && (
            <a
              href={spotifyUrl(music.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-ink hover:bg-white"
            >
              <Music className="h-3.5 w-3.5" /> Muziek erbij: {music.label}
            </a>
          )}
          <a href={`/inspiratie/${s.id}`} className="mt-2 ml-2 inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-ink hover:bg-white">
            Versiering, hapjes en outfits in deze stijl →
          </a>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {s.palette.map((c) => (
            <span key={c} className="h-7 w-7 rounded-full ring-2 ring-white" style={{ background: c }} title={c} />
          ))}
          {onClear && (
            <button type="button" onClick={onClear} className="ml-1 rounded-full p-1.5 text-ink-muted hover:bg-white/60" aria-label="Stijl wissen">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {s.photos.length > 0 && (
        <p className="px-4 pb-3 text-[11px]" style={{ color: s.palette[3], opacity: 0.6 }}>
          Foto&apos;s: Unsplash
        </p>
      )}
    </div>
  );
}
