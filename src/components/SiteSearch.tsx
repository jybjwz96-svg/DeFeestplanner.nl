"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { searchSite, type SearchItem } from "@/lib/siteSearch";
import { PROVIDERS, PROVIDER_COLORS, affiliateUrl } from "@/lib/affiliate";

/** Open de zoekbalk vanaf elke knop: window.dispatchEvent(new Event(OPEN_SEARCH)). */
export const OPEN_SEARCH = "fp:zoeken";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH));

const POPULAR: [string, string][] = [
  ["🧒", "Kinderfeestje"],
  ["🎂", "Verjaardag"],
  ["🍢", "Hapjes"],
  ["💌", "Uitnodiging"],
  ["🎁", "Wenslijst"],
  ["🦖", "Dino"],
];

let cache: SearchItem[] | null = null;

/** Zoekvenster voor de hele site. Eén keer in de layout; opent via de zoekknop (onderbalk of kop). */
export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SearchItem[] | null>(cache);
  const input = useRef<HTMLInputElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(OPEN_SEARCH, on);
    return () => window.removeEventListener(OPEN_SEARCH, on);
  }, []);
  // Naar een andere pagina = venster dicht.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => input.current?.focus());
    if (!cache)
      fetch("/api/zoekindex")
        .then((r) => r.json())
        .then((d: SearchItem[]) => {
          cache = d;
          setItems(d);
        })
        .catch(() => setItems([]));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const results = useMemo(() => (items ? searchSite(items, q) : []), [items, q]);
  const term = q.trim();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:bg-[#1f1813]/40 lg:p-6 lg:pt-20" role="dialog" aria-modal="true" aria-label="Zoeken" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="flex h-full flex-col bg-sand-50 lg:mx-auto lg:h-auto lg:max-h-[75vh] lg:max-w-2xl lg:overflow-hidden lg:rounded-3xl lg:shadow-2xl">
      <form
        className="flex items-center gap-2 border-b border-sand-200 px-4 py-3 sm:px-6"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) window.location.href = results[0].h;
        }}
      >
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 py-2.5 focus-within:border-accent">
          <Search className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden />
          <span className="sr-only">Zoek op de site</span>
          <input
            ref={input}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Waar ben je naar op zoek?"
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
            enterKeyHint="search"
            autoComplete="off"
          />
        </label>
        <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-sand-100" aria-label="Zoeken sluiten">
          <X className="h-5 w-5" />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        {term.length < 2 ? (
          <>
            <p className="text-sm font-semibold text-ink-soft">Veel gezocht</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {POPULAR.map(([e, t]) => (
                <button key={t} type="button" onClick={() => setQ(t)} className="rounded-full border border-sand-200 bg-white px-3.5 py-2 text-sm font-semibold text-ink hover:border-sand-400">
                  <span aria-hidden>{e}</span> {t}
                </button>
              ))}
            </div>
            <p className="mt-6 text-sm text-ink-muted">Zoek een feest, thema, gids of hulpje. Of zoek meteen spullen bij bol en Amazon.</p>
          </>
        ) : (
          <>
            {results.length > 0 ? (
              <ul className="divide-y divide-sand-100 overflow-hidden rounded-2xl border border-sand-200 bg-white">
                {results.map((r) => (
                  <li key={r.h}>
                    <Link href={r.h} className="flex items-center gap-3 px-4 py-3 hover:bg-sand-50">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 text-lg" aria-hidden>
                        {r.e}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{r.t}</span>
                        <span className="block text-xs text-ink-muted">{r.k}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              items && <p className="text-sm text-ink-soft">Op onze site vonden we niets voor &ldquo;{term}&rdquo;.</p>
            )}
            {/* Spullen zoeken bij de winkels: gewone partnerlinks, duidelijk gemeld. Wat je typt tellen we niet. */}
            <div className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-sand-200">
              <p className="text-sm font-semibold">Spullen zoeken: &ldquo;{term}&rdquo;</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {PROVIDERS.map((p) => (
                  <a
                    key={p.id}
                    href={affiliateUrl(p.search(term), p.id)}
                    data-klik="zoekbalk"
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-sand-200 px-3 py-2.5 text-sm font-semibold text-ink hover:border-sand-400"
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: PROVIDER_COLORS[p.id] }} aria-hidden /> Bij {p.name}
                  </a>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-ink-muted">Partnerlink: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
            </div>
          </>
        )}
      </div>
      </div>
    </div>
  );
}
