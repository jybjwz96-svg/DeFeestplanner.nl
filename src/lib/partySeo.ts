/**
 * Teksten voor Google op de feestpagina's: een kop met het woord waarop mensen zoeken
 * ("kinderfeestje organiseren") en veelgestelde vragen die uit de feestgegevens volgen.
 */
import type { Article, PartyType } from "@/lib/types";
import { venueKindsFor } from "@/lib/venues";
import { SEASONS } from "@/lib/seasonal";

/** Zoekwoord per feest, zoals mensen het in Google typen. */
const HEADINGS: Record<string, string> = {
  zomerfeest: "Zomerfeest organiseren",
  verjaardagsfeest: "Verjaardagsfeest organiseren",
  kinderfeest: "Kinderfeestje organiseren",
  themafeest: "Verkleedfeest organiseren",
  winterfeest: "Winterfeest organiseren",
  kerstfeest: "Kerstfeest organiseren",
  "oud-en-nieuw": "Oud en Nieuw feest organiseren",
  bruiloft: "Bruiloft organiseren",
  babyshower: "Babyshower organiseren",
  jubileumfeest: "Jubileumfeest organiseren",
  buurtfeest: "Buurtfeest organiseren",
  koningsdag: "Koningsdag vieren",
  voetbalfeest: "Voetbalfeest organiseren",
  sinterklaas: "Sinterklaas vieren",
  carnaval: "Carnavalsfeest organiseren",
  valentijn: "Valentijnsdag vieren",
  pasen: "Pasen vieren",
  genderreveal: "Gender reveal organiseren",
  vrijgezellenfeest: "Vrijgezellenfeest organiseren",
  afscheidsfeest: "Afscheidsfeest organiseren",
  housewarming: "Housewarming organiseren",
  borrelavond: "Borrelavond organiseren",
  tienerfeest: "Tienerfeest organiseren",
  communie: "Communiefeest organiseren",
};

/** Hoofdkop van de feestpagina, bijvoorbeeld "Babyshower organiseren". */
export function partyHeading(p: Pick<PartyType, "slug" | "name">): string {
  return HEADINGS[p.slug] ?? `${p.name.split(" / ")[0]} organiseren`;
}

/** Korte naam voor in een zin: "Bruiloft / Huwelijksfeest" wordt "bruiloft". */
export function partyWord(p: Pick<PartyType, "slug" | "name">): string {
  const base = (HEADINGS[p.slug] ?? p.name).replace(/ (organiseren|vieren)$/, "").split(" / ")[0];
  // Feestdagen en namen houden hun hoofdletter.
  return ["Sinterklaas", "Pasen", "Koningsdag"].includes(base) ? base : base.charAt(0).toLowerCase() + base.slice(1);
}

const lijst = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} en ${xs[xs.length - 1]}`);

const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/** Veelgestelde vragen voor een feestpagina. Alles volgt uit de gegevens van het feest; geen prijzen. */
export function partyFaq(p: PartyType, articles: Pick<Article, "slug" | "name">[]): { q: string; a: string }[] {
  const word = partyWord(p);
  /** "een kinderfeestje", maar gewoon "Sinterklaas". */
  const een = /^[A-Z]/.test(word) ? word : `een ${word}`;
  const name = (slug: string) => articles.find((a) => a.slug === slug)?.name;
  const essentials = p.items
    .filter((i) => i.priority === "essentieel" && !i.when)
    .map((i) => name(i.article))
    .filter((n): n is string => !!n)
    .slice(0, 6)
    .map((n) => n.charAt(0).toLowerCase() + n.slice(1));
  const earliest = Math.min(-56, ...p.tasks.map((t) => t.offsetDays));
  const weeks = Math.round(-earliest / 7);
  const venues = venueKindsFor(p.slug).slice(0, 5).map((v) => v.label.toLowerCase());
  const season = SEASONS[p.slug];

  const faq: { q: string; a: string }[] = [];
  if (essentials.length >= 3) {
    faq.push({
      q: `Wat heb je nodig voor ${een}?`,
      a: `De basis is ${lijst(essentials)}. In de gratis checklist hierboven staat alles op een rij, met de aantallen voor jouw aantal gasten.`,
    });
  }
  faq.push({
    q: `Hoe lang van tevoren begin je met plannen?`,
    a: `Begin ongeveer ${weeks} weken van tevoren: dan leg je de datum vast, maak je de gastenlijst en regel je de locatie. Twee tot drie weken vooraf verstuur je de uitnodigingen. De takenlijst zet alles voor je op datum.`,
  });
  faq.push({
    q: `Voor hoeveel gasten is de checklist?`,
    a: `We rekenen standaard met ${p.defaultGuests} gasten. Pas het aantal aan, dan rekent de planner alle hoeveelheden opnieuw uit, van drinken tot stoelen.`,
  });
  if (venues.length >= 2) {
    faq.push({
      q: `Waar kun je ${een} houden?`,
      a: `Thuis of in de tuin kan prima. Wil je liever ergens heen, denk dan aan een ${lijst(venues)}. Bij "Locaties en uitjes" zoek je met één tik wat er bij jou in de buurt is.`,
    });
  }
  if (season) {
    faq.push({
      q: `Wanneer vier je ${een}?`,
      a: `Meestal tussen ${season[0][1]} ${MONTHS[season[0][0] - 1]} en ${season[1][1]} ${MONTHS[season[1][0] - 1]}. Plan op tijd: in die periode zijn locaties en huurspullen snel volgeboekt.`,
    });
  }
  faq.push({
    q: "Is de feestplanner gratis?",
    a: "Ja, helemaal gratis en zonder account. Je kunt je planning bewaren met een eigen link en delen met helpers.",
  });
  return faq;
}
