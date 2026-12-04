/** "Locatie huren in de buurt": zoekopdrachten naar passende zalen via Google Maps (geen betaalde API). */

export interface VenueKind {
  id: string;
  label: string;
  emoji: string;
  /** Zoekterm voor Google Maps, de plaats komt erachter. */
  query: string;
  hint: string;
}

export const VENUE_KINDS: Record<string, VenueKind> = {
  feestzaal: { id: "feestzaal", label: "Feestzaal", emoji: "🎉", query: "feestzaal huren", hint: "Een zaal met bar, geluid en ruimte om te dansen." },
  partycentrum: { id: "partycentrum", label: "Partycentrum", emoji: "🪩", query: "partycentrum", hint: "Alles geregeld: eten, drinken, DJ. Fijn voor grote groepen." },
  restaurant: { id: "restaurant", label: "Restaurant met zaaltje", emoji: "🍽️", query: "restaurant met zaal voor groepen", hint: "Lekker eten zonder zelf te koken, met een eigen ruimte." },
  cafe: { id: "cafe", label: "Café of bar (afhuren)", emoji: "🍻", query: "café zaal afhuren", hint: "Gezellig en informeel; vaak geen zaalhuur bij genoeg omzet." },
  boerderij: { id: "boerderij", label: "Boerderij of schuur", emoji: "🌾", query: "feestlocatie boerderij", hint: "Landelijke sfeer, vaak met buitenruimte." },
  strand: { id: "strand", label: "Strandpaviljoen", emoji: "🏖️", query: "strandpaviljoen feest", hint: "Zomerse sfeer met zand onder je voeten." },
  buurthuis: { id: "buurthuis", label: "Buurthuis of wijkcentrum", emoji: "🏘️", query: "buurthuis zaal huren", hint: "Betaalbaar en vaak dichtbij; zelf eten en drinken regelen." },
  sportkantine: { id: "sportkantine", label: "Sportkantine", emoji: "⚽", query: "sportkantine huren feest", hint: "Ruim, met bar en vaak een groot scherm." },
  kinderfeest: { id: "kinderfeest", label: "Kinderfeestlocatie", emoji: "🧸", query: "kinderfeestje locatie", hint: "Speelparadijs, kinderboerderij of knutselatelier: zij regelen het programma." },
  trouwlocatie: { id: "trouwlocatie", label: "Trouwlocatie", emoji: "💒", query: "trouwlocatie", hint: "Kasteel, landgoed of bijzondere zaal voor de grote dag." },
  vergaderruimte: { id: "vergaderruimte", label: "Zaal met catering", emoji: "🥂", query: "zaal huren met catering", hint: "Netjes en verzorgd, voor een receptie of jubileum." },
  vakantiehuis: { id: "vakantiehuis", label: "Groepsaccommodatie", emoji: "🏡", query: "groepsaccommodatie", hint: "Een heel weekend samen, ideaal voor een vrijgezellenfeest." },
};

const DEFAULT = ["feestzaal", "restaurant", "cafe", "buurthuis"];

/** Welke soorten locaties passen bij welk feest (de beste eerst). */
const BY_PARTY: Record<string, string[]> = {
  zomerfeest: ["boerderij", "strand", "feestzaal", "cafe"],
  verjaardagsfeest: ["cafe", "restaurant", "feestzaal", "partycentrum"],
  kinderfeest: ["kinderfeest", "buurthuis", "sportkantine"],
  themafeest: ["feestzaal", "partycentrum", "cafe", "boerderij"],
  winterfeest: ["boerderij", "cafe", "restaurant", "feestzaal"],
  kerstfeest: ["restaurant", "feestzaal", "boerderij", "vergaderruimte"],
  bruiloft: ["trouwlocatie", "boerderij", "feestzaal", "strand"],
  babyshower: ["restaurant", "cafe", "buurthuis"],
  jubileumfeest: ["vergaderruimte", "restaurant", "feestzaal", "partycentrum"],
  buurtfeest: ["buurthuis", "sportkantine", "cafe"],
  koningsdag: ["cafe", "buurthuis", "sportkantine"],
  voetbalfeest: ["sportkantine", "cafe", "feestzaal"],
  sinterklaas: ["buurthuis", "restaurant"],
  carnaval: ["cafe", "feestzaal", "partycentrum"],
  pasen: ["restaurant", "boerderij"],
  genderreveal: ["restaurant", "cafe", "buurthuis"],
  vrijgezellenfeest: ["vakantiehuis", "cafe", "restaurant", "strand"],
  afscheidsfeest: ["cafe", "restaurant", "vergaderruimte", "feestzaal"],
  housewarming: ["cafe", "buurthuis"],
  tienerfeest: ["partycentrum", "feestzaal", "sportkantine", "buurthuis"],
  communie: ["restaurant", "vergaderruimte", "boerderij"],
};

export function venueKindsFor(partySlug: string, guests = 0): VenueKind[] {
  const ids = [...(BY_PARTY[partySlug] ?? DEFAULT)];
  // Bij een grote groep is een partycentrum of feestzaal vaak nodig.
  if (guests >= 80) for (const id of ["partycentrum", "feestzaal"]) if (!ids.includes(id)) ids.push(id);
  return ids.map((id) => VENUE_KINDS[id]).filter(Boolean);
}

/** Google Maps-zoeklink, bijvoorbeeld "feestzaal huren Utrecht". */
export function mapsSearchUrl(query: string, place: string, near?: { lat: number; lng: number } | null): string {
  if (near) {
    // Rond je eigen locatie: Google Maps zoekt dan op de kaart rond dit punt (afgerond, ongeveer op 100 meter).
    const q = query.trim().replace(/\s+/g, " ");
    return `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${near.lat.toFixed(3)},${near.lng.toFixed(3)},13z`;
  }
  const q = `${query} ${place}`.trim().replace(/\s+/g, " ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** Vragen om te stellen voordat je een locatie boekt. */
export const VENUE_QUESTIONS = [
  "Is de datum nog vrij, en tot hoe laat mag het feest duren?",
  "Hoeveel gasten passen er (staand en zittend)?",
  "Mag je zelf eten, drinken of een DJ meenemen, of moet dat via hen?",
  "Wat zit er bij de prijs in: zaalhuur, personeel, schoonmaak, geluid?",
  "Is er parkeerplaats en is de zaal goed bereikbaar (ook rolstoel)?",
  "Wat zijn de annuleringsvoorwaarden?",
];
