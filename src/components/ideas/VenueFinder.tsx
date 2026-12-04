"use client";

import { useEffect, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { mapsSearchUrl, venueKindsFor } from "@/lib/venues";

export function VenueFinder({ parties, initialParty = "" }: { parties: { slug: string; name: string }[]; initialParty?: string }) {
  const [place, setPlace] = useState("");
  const [party, setParty] = useState(initialParty);
  const [guests, setGuests] = useState(40);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fp_woonplaats");
      if (saved) setPlace(saved);
    } catch {
      /* geen opslag */
    }
  }, []);
  useEffect(() => {
    try {
      if (place.trim()) localStorage.setItem("fp_woonplaats", place.trim());
    } catch {
      /* geen opslag */
    }
  }, [place]);

  const kinds = venueKindsFor(party, guests);
  const ready = place.trim().length >= 2;

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
        <div>
          <label className="label" htmlFor="v-plaats">
            Woonplaats
          </label>
          <input id="v-plaats" className="input" value={place} maxLength={60} onChange={(e) => setPlace(e.target.value)} placeholder="Bijvoorbeeld Utrecht" autoComplete="address-level2" />
        </div>
        <div>
          <label className="label" htmlFor="v-feest">
            Soort feest
          </label>
          <select id="v-feest" className="input" value={party} onChange={(e) => setParty(e.target.value)}>
            <option value="">Iets anders</option>
            {parties.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="v-gasten">
            Aantal gasten
          </label>
          <input id="v-gasten" type="number" min={1} max={2000} className="input" value={guests} onChange={(e) => setGuests(Math.max(1, Math.min(2000, Number(e.target.value) || 1)))} />
        </div>
      </div>

      {!ready && <p className="text-sm text-ink-muted">Vul je woonplaats in, dan zie je hieronder zoekknoppen voor locaties in de buurt.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {kinds.map((k) => (
          <div key={k.id} className={`card flex gap-4 p-5 ${ready ? "" : "opacity-60"}`}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-100 text-2xl" aria-hidden>
              {k.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold">{k.label}</h3>
              <p className="text-sm text-ink-soft">{k.hint}</p>
              {ready ? (
                <a href={mapsSearchUrl(k.query, place)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-3">
                  <MapPin className="h-4 w-4" /> Zoek in {place.trim()}
                </a>
              ) : (
                <span className="btn btn-secondary btn-sm mt-3 cursor-not-allowed" aria-disabled>
                  <Search className="h-4 w-4" /> Vul eerst je woonplaats in
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-ink-muted">De knoppen openen Google Maps met locaties in de buurt, met foto&apos;s, reviews en contactgegevens.</p>
    </div>
  );
}

/**
 * Compacte versie voor in de planner, direct bij "Waar vindt het plaats?":
 * woonplaats invullen en meteen zoekknoppen naar passende locaties.
 */
export function VenueQuick({ party, guests }: { party: string; guests: number }) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fp_woonplaats");
      if (saved) setPlace(saved);
    } catch {
      /* geen opslag */
    }
  }, []);
  const save = (v: string) => {
    setPlace(v);
    try {
      if (v.trim()) localStorage.setItem("fp_woonplaats", v.trim());
    } catch {
      /* geen opslag */
    }
  };

  const ready = place.trim().length >= 2;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
        <MapPin className="h-4 w-4" /> Liever een locatie huren? Zoek er een in de buurt
      </button>
    );
  }
  return (
    <div className="mt-3 rounded-2xl bg-sand-50 p-4">
      <label className="label" htmlFor="vq-plaats">
        Locatie huren: in welke plaats?
      </label>
      <input id="vq-plaats" className="input max-w-xs" value={place} maxLength={60} onChange={(e) => save(e.target.value)} placeholder="Bijvoorbeeld Utrecht" autoComplete="address-level2" />
      <div className="mt-3 flex flex-wrap gap-2">
        {venueKindsFor(party, guests).map((k) =>
          ready ? (
            <a key={k.id} href={mapsSearchUrl(k.query, place)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              {k.emoji} {k.label}
            </a>
          ) : (
            <span key={k.id} className="btn btn-secondary btn-sm cursor-not-allowed opacity-60" aria-disabled>
              {k.emoji} {k.label}
            </span>
          ),
        )}
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {ready ? "Opent Google Maps met locaties in de buurt, met foto's en reviews." : "Vul eerst je woonplaats in."}{" "}
        <a href={`/locatie-huren?feest=${party}`} className="underline">
          Tips voor het boeken
        </a>
      </p>
    </div>
  );
}
