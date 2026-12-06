"use client";

import { useEffect, useState } from "react";
import { Loader2, LocateFixed, MapPin, Search, X } from "lucide-react";
import { mapsSearchUrl, venueKindsFor } from "@/lib/venues";

type Near = { lat: number; lng: number };

/** Locatie van het apparaat, alleen na toestemming. Wordt niet bewaard en niet naar ons gestuurd. */
function useNearby() {
  const [near, setNear] = useState<Near | null>(null);
  const [status, setStatus] = useState<"" | "zoeken" | "fout">("");
  const locate = () => {
    if (!("geolocation" in navigator)) return setStatus("fout");
    setStatus("zoeken");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setNear({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("");
      },
      () => setStatus("fout"),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    );
  };
  return { near, status, locate, clear: () => setNear(null) };
}

/** Knop "In mijn omgeving" of, als die actief is, een label met een kruisje. */
function NearbyButton({ nearby }: { nearby: ReturnType<typeof useNearby> }) {
  if (nearby.near) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-dark">
        <LocateFixed className="h-4 w-4" /> Rond mijn locatie
        <button type="button" onClick={nearby.clear} aria-label="Toch een plaats invullen" className="ml-1 rounded-full p-0.5 hover:bg-white/60">
          <X className="h-3.5 w-3.5" />
        </button>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" onClick={nearby.locate} disabled={nearby.status === "zoeken"} className="btn btn-secondary btn-sm">
        {nearby.status === "zoeken" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />} Zoek in mijn omgeving
      </button>
      {nearby.status === "fout" && <span className="text-xs text-ink-muted">Je locatie kon niet worden opgehaald. Geef toestemming in je browser of vul een plaats in.</span>}
    </span>
  );
}

export function VenueFinder({ parties, initialParty = "" }: { parties: { slug: string; name: string }[]; initialParty?: string }) {
  const [place, setPlace] = useState("");
  const [party, setParty] = useState(initialParty);
  const [guests, setGuests] = useState(40);
  const nearby = useNearby();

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
  const ready = !!nearby.near || place.trim().length >= 2;
  const where = nearby.near ? "je omgeving" : place.trim();

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
        <div>
          <label className="label" htmlFor="v-plaats">
            Woonplaats
          </label>
          <input id="v-plaats" className="input" value={place} maxLength={60} onChange={(e) => { setPlace(e.target.value); nearby.clear(); }} placeholder="Bijvoorbeeld Utrecht" autoComplete="address-level2" />
          <div className="mt-2">
            <NearbyButton nearby={nearby} />
          </div>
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

      {!ready && <p className="text-sm text-ink-muted">Vul je woonplaats in of tik op &lsquo;Zoek in mijn omgeving&rsquo;, dan zie je hieronder zoekknoppen voor locaties in de buurt.</p>}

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
                <a href={mapsSearchUrl(k.query, place, nearby.near)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-3">
                  <MapPin className="h-4 w-4" /> Zoek in {where}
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
export function VenueQuick({ party, guests, startOpen = false }: { party: string; guests: number; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [place, setPlace] = useState("");
  const nearby = useNearby();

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
    nearby.clear();
    try {
      if (v.trim()) localStorage.setItem("fp_woonplaats", v.trim());
    } catch {
      /* geen opslag */
    }
  };

  const ready = !!nearby.near || place.trim().length >= 2;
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
      <div className="mt-2">
        <NearbyButton nearby={nearby} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {venueKindsFor(party, guests).map((k) =>
          ready ? (
            <a key={k.id} href={mapsSearchUrl(k.query, place, nearby.near)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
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
        {ready ? "Opent Google Maps met locaties in de buurt, met foto's en reviews." : "Vul eerst je woonplaats in of zoek in je omgeving."}{" "}
        <a href={`/locatie-huren?feest=${party}`} className="underline">
          Tips voor het boeken
        </a>
      </p>
    </div>
  );
}
