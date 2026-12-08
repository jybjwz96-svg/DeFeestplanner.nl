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
  // Uitjes: locaties die zelf het programma verzorgen.
  pannenkoekenhuis: { id: "pannenkoekenhuis", label: "Pannenkoekenhuis", emoji: "🥞", query: "pannenkoekenhuis kinderfeestje", hint: "Pannenkoeken eten en vaak een speeltuin erbij. Veel hebben een kinderfeestarrangement." },
  binnenspeeltuin: { id: "binnenspeeltuin", label: "Binnenspeeltuin", emoji: "🛝", query: "binnenspeeltuin kinderfeestje", hint: "Klimmen, glijden en ballenbak, ook als het regent. Eten en drinken zit vaak in het arrangement." },
  kinderboerderij: { id: "kinderboerderij", label: "Kinderboerderij of zorgboerderij", emoji: "🐐", query: "kinderboerderij kinderfeestje", hint: "Dieren voeren, knuffelen en buiten spelen. Fijn voor de jongste kinderen." },
  trampolinepark: { id: "trampolinepark", label: "Trampolinepark", emoji: "🤸", query: "trampolinepark kinderfeestje", hint: "Springen tot je niet meer kan. Populair vanaf een jaar of 6." },
  zwembad: { id: "zwembad", label: "Zwembad met glijbanen", emoji: "🏊", query: "subtropisch zwembad kinderfeestje", hint: "Zwemfeestje met glijbanen. Let op: kinderen hebben vaak een zwemdiploma nodig." },
  bowling: { id: "bowling", label: "Bowlingbaan", emoji: "🎳", query: "bowling", hint: "Voor jong en oud. Vaak met een arrangement inclusief eten, zoals friet of een buffet." },
  lasergame: { id: "lasergame", label: "Lasergamen", emoji: "🔫", query: "lasergame", hint: "Spannend in het donker, in teams tegen elkaar. Meestal vanaf 8 jaar." },
  escaperoom: { id: "escaperoom", label: "Escape room", emoji: "🔐", query: "escape room", hint: "Samen raadsels oplossen binnen een uur. Leuk voor kleine groepen van 4 tot 8." },
  kartbaan: { id: "kartbaan", label: "Kartbaan", emoji: "🏎️", query: "kartbaan", hint: "Racen tegen elkaar op een binnen- of buitenbaan. Vaak met een grand prix-arrangement." },
  irishpub: { id: "irishpub", label: "Irish pub", emoji: "🍀", query: "irish pub", hint: "Gezellig borrelen met live muziek of een pubquiz. Vraag naar een gereserveerde hoek." },
  karaoke: { id: "karaoke", label: "Karaokebar", emoji: "🎤", query: "karaoke bar", hint: "Een eigen karaokeroom voor je groep: zingen zonder publiek, of juist op het podium." },
  workshop: { id: "workshop", label: "Workshop", emoji: "🍸", query: "workshop groep cocktails", hint: "Cocktails shaken, sushi maken of schilderen: samen iets leren en lachen." },
  sloep: { id: "sloep", label: "Sloep of rondvaart", emoji: "⛵", query: "sloep huren", hint: "Varen door de grachten of over de plas, met een hapje en drankje aan boord." },
  midgetgolf: { id: "midgetgolf", label: "(Glow)golf of midgetgolf", emoji: "⛳", query: "glowgolf midgetgolf", hint: "Midgetgolf binnen in neonlicht of buiten op een baan. Rustig en grappig tegelijk." },
};

const DEFAULT = ["feestzaal", "restaurant", "cafe", "buurthuis"];

/** Welke soorten locaties passen bij welk feest (de beste eerst). */
const BY_PARTY: Record<string, string[]> = {
  zomerfeest: ["boerderij", "strand", "sloep", "feestzaal", "cafe"],
  verjaardagsfeest: ["cafe", "restaurant", "feestzaal", "partycentrum", "bowling", "karaoke", "escaperoom", "workshop"],
  kinderfeest: ["pannenkoekenhuis", "binnenspeeltuin", "kinderboerderij", "trampolinepark", "zwembad", "bowling", "lasergame", "kinderfeest", "buurthuis"],
  themafeest: ["feestzaal", "partycentrum", "cafe", "boerderij", "escaperoom"],
  winterfeest: ["boerderij", "cafe", "restaurant", "feestzaal", "bowling"],
  kerstfeest: ["restaurant", "feestzaal", "boerderij", "vergaderruimte"],
  "oud-en-nieuw": ["cafe", "feestzaal", "restaurant"],
  valentijn: ["restaurant", "workshop", "cafe"],
  bruiloft: ["trouwlocatie", "boerderij", "feestzaal", "strand"],
  babyshower: ["restaurant", "cafe", "buurthuis"],
  jubileumfeest: ["vergaderruimte", "restaurant", "feestzaal", "partycentrum"],
  buurtfeest: ["buurthuis", "sportkantine", "cafe"],
  koningsdag: ["cafe", "buurthuis", "sportkantine"],
  voetbalfeest: ["sportkantine", "cafe", "irishpub", "feestzaal"],
  sinterklaas: ["buurthuis", "restaurant"],
  carnaval: ["cafe", "feestzaal", "partycentrum"],
  pasen: ["restaurant", "boerderij"],
  genderreveal: ["restaurant", "cafe", "buurthuis"],
  vrijgezellenfeest: ["kartbaan", "karaoke", "irishpub", "workshop", "escaperoom", "sloep", "lasergame", "vakantiehuis", "restaurant", "strand"],
  afscheidsfeest: ["cafe", "restaurant", "vergaderruimte", "feestzaal", "sloep", "workshop"],
  housewarming: ["cafe", "buurthuis"],
  borrelavond: ["cafe", "irishpub", "restaurant", "sloep"],
  tienerfeest: ["lasergame", "trampolinepark", "bowling", "escaperoom", "karaoke", "midgetgolf", "kartbaan", "partycentrum"],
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
