"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Search, X } from "lucide-react";
import { PROVIDERS, PROVIDER_COLORS, affiliateUrl } from "@/lib/affiliate";
import { BolTopPicks, bolTopEnabled } from "@/components/BolTopPicks";

const REL = "noopener noreferrer nofollow sponsored";

/** Snelle ideeën: feest én daarbuiten (alles wat je via onze links koopt, telt mee). */
export const SEARCH_IDEAS = ["Ballonnen", "Cadeau voor haar", "Cadeau voor hem", "Speelgoed", "Bordspel", "Keukenmachine", "Koptelefoon", "Tuinverlichting"];

/** Zoeklink met onze partnercode. */
export function freeSearchUrl(providerId: string, q: string): string {
  const p = PROVIDERS.find((x) => x.id === providerId)!;
  return affiliateUrl(p.search(q), p.id);
}

/**
 * Vrij zoeken bij bol en Amazon: zoekwoord typen, op een winkel tikken. Werkt voor alles,
 * ook buiten feestartikelen. De knoppen zijn gewone links, zodat de klikteller ze meetelt.
 */
export function FreeSearch({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial);
  const [shown, setShown] = useState(initial.trim());
  const inputRef = useRef<HTMLInputElement>(null);
  const term = q.trim();

  // ?q= in het webadres (bijv. vanaf een andere pagina) meteen invullen.
  useEffect(() => {
    if (initial) return;
    const fromUrl = new URLSearchParams(window.location.search).get("q")?.trim();
    if (fromUrl) {
      setQ(fromUrl);
      setShown(fromUrl);
    }
  }, [initial]);

  const pick = (idea: string) => {
    setQ(idea);
    setShown(idea);
  };

  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-4 shadow-sm sm:p-6">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setShown(term);
          inputRef.current?.blur();
        }}
        className="relative"
      >
        <label htmlFor="vrij-zoeken" className="sr-only">
          Wat zoek je?
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
        <input
          ref={inputRef}
          id="vrij-zoeken"
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          className="input !pl-11 !pr-10 text-base"
          placeholder="Bijv. ballonnen, koptelefoon of bordspel"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={100}
        />
        {q && (
          <button type="button" onClick={() => { setQ(""); setShown(""); inputRef.current?.focus(); }} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-sand-100" aria-label="Zoekwoord wissen">
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {PROVIDERS.map((p) =>
          term ? (
            <a
              key={p.id}
              href={freeSearchUrl(p.id, term)}
              data-klik={`zoeken ${term}`}
              target="_blank"
              rel={REL}
              className="btn justify-center whitespace-nowrap border border-sand-200 bg-white !px-3 text-ink shadow-sm hover:border-accent"
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PROVIDER_COLORS[p.id] }} aria-hidden />
              Zoek bij {p.id === "bol" ? "bol" : "Amazon"} <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </a>
          ) : (
            <span key={p.id} aria-disabled="true" className="btn cursor-default justify-center whitespace-nowrap border border-sand-200 bg-sand-50 !px-3 text-ink-muted">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full opacity-50" style={{ background: PROVIDER_COLORS[p.id] }} aria-hidden />
              Zoek bij {p.id === "bol" ? "bol" : "Amazon"}
            </span>
          ),
        )}
      </div>

      {shown && bolTopEnabled() && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">Best beoordeeld bij bol</p>
          <BolTopPicks query={shown} klik={`zoeken ${shown}`} searchUrl={freeSearchUrl("bol", shown)} />
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Snel zoeken</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {SEARCH_IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => pick(idea)} className={`chip ${shown === idea ? "!border-accent !bg-accent-soft/60 !text-accent" : ""}`}>
              {idea}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
