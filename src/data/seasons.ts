/**
 * Feestkalender voor het blok "Binnenkort te vieren" op de homepage.
 * Alle datums worden per jaar uitgerekend, zodat het blok vanzelf meebeweegt.
 */

export interface Occasion {
  id: string;
  name: string;
  emoji: string;
  /** Korte zin onder de naam. */
  text: string;
  /** Waar de knop naartoe gaat. */
  href: string;
  /** Datum in een bepaald jaar (maand is 0-11). */
  date: (year: number) => Date;
}

/** Paaszondag (Gregoriaans, algoritme van Meeus/Jones/Butcher). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** De n-de zondag van een maand (maand 0-11). */
function nthSunday(year: number, month: number, n: number): Date {
  const first = new Date(year, month, 1);
  const offset = (7 - first.getDay()) % 7;
  return new Date(year, month, 1 + offset + (n - 1) * 7);
}

export const OCCASIONS: Occasion[] = [
  { id: "sinterklaas", name: "Sinterklaas", emoji: "🎁", text: "Pakjesavond met surprises, gedichten en strooigoed.", href: "/feesten/sinterklaas", date: (y) => new Date(y, 11, 5) },
  { id: "kerst", name: "Kerst", emoji: "🎄", text: "Een warme kerstavond of kerstborrel met iedereen erbij.", href: "/feesten/kerstfeest", date: (y) => new Date(y, 11, 25) },
  { id: "oudjaar", name: "Oud en Nieuw", emoji: "🥂", text: "Oliebollen, bubbels en aftellen naar het nieuwe jaar.", href: "/feesten/oud-en-nieuw", date: (y) => new Date(y, 11, 31) },
  { id: "valentijn", name: "Valentijnsdag", emoji: "💝", text: "Een romantisch etentje of een feestje met vrienden.", href: "/inspiratie#romantisch", date: (y) => new Date(y, 1, 14) },
  { id: "carnaval", name: "Carnaval", emoji: "🎭", text: "Verkleden, polonaise en een feest vol kleur.", href: "/feesten/carnaval", date: (y) => addDays(easterSunday(y), -49) },
  { id: "pasen", name: "Pasen", emoji: "🐣", text: "Paasbrunch en eieren zoeken voor groot en klein.", href: "/feesten/pasen", date: (y) => easterSunday(y) },
  {
    id: "koningsdag",
    name: "Koningsdag",
    emoji: "👑",
    text: "Alles oranje: vrijmarkt, spelletjes en een feestje in de straat.",
    href: "/feesten/koningsdag",
    // Valt 27 april op zondag, dan wordt het op zaterdag 26 april gevierd.
    date: (y) => (new Date(y, 3, 27).getDay() === 0 ? new Date(y, 3, 26) : new Date(y, 3, 27)),
  },
  { id: "moederdag", name: "Moederdag", emoji: "💐", text: "Verras mama met een ontbijt of een gezellige middag.", href: "/eigen-feest", date: (y) => nthSunday(y, 4, 2) },
  { id: "vaderdag", name: "Vaderdag", emoji: "👔", text: "Een barbecue of uitje om papa in het zonnetje te zetten.", href: "/feesten/zomerfeest", date: (y) => nthSunday(y, 5, 3) },
  { id: "zomer", name: "Begin van de zomer", emoji: "☀️", text: "Tijd voor tuinfeesten, barbecues en lange avonden buiten.", href: "/feesten/zomerfeest", date: (y) => new Date(y, 5, 21) },
  { id: "halloween", name: "Halloween", emoji: "🎃", text: "Griezelen met verkleedkleren, pompoenen en spannende hapjes.", href: "/feesten/themafeest", date: (y) => new Date(y, 9, 31) },
];

export interface UpcomingOccasion {
  occasion: Occasion;
  date: Date;
  daysAway: number;
}

/** De eerstvolgende feestdagen vanaf `today` (vandaag telt mee). */
export function upcomingOccasions(today: Date, count = 3): UpcomingOccasion[] {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const list: UpcomingOccasion[] = [];
  for (const occasion of OCCASIONS) {
    for (const year of [start.getFullYear(), start.getFullYear() + 1]) {
      const date = occasion.date(year);
      if (date >= start) {
        list.push({ occasion, date, daysAway: Math.round((date.getTime() - start.getTime()) / 86_400_000) });
        break;
      }
    }
  }
  return list.sort((a, b) => a.daysAway - b.daysAway).slice(0, count);
}

/** "vandaag", "morgen", "over 12 dagen", "over 3 weken". */
export function daysAwayLabel(days: number): string {
  if (days <= 0) return "vandaag!";
  if (days === 1) return "morgen";
  if (days < 21) return `over ${days} dagen`;
  if (days < 60) return `over ${Math.round(days / 7)} weken`;
  return `over ${Math.round(days / 30)} maanden`;
}
