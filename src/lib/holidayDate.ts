/**
 * Vaste feestdagen: bij deze feesten vullen we de datum alvast in (de eerstvolgende keer).
 * Je kunt hem daarna gewoon aanpassen, bijvoorbeeld naar Tweede Kerstdag of een weekend ervoor.
 */
import { easterSunday } from "@/data/seasons";

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const RULES: Record<string, { label: string; date: (year: number) => Date }> = {
  kerstfeest: { label: "Eerste Kerstdag", date: (y) => new Date(y, 11, 25) },
  "oud-en-nieuw": { label: "Oudejaarsavond", date: (y) => new Date(y, 11, 31) },
  pasen: { label: "Eerste Paasdag", date: (y) => easterSunday(y) },
  valentijn: { label: "Valentijnsdag", date: (y) => new Date(y, 1, 14) },
  sinterklaas: { label: "Pakjesavond", date: (y) => new Date(y, 11, 5) },
  // Valt 27 april op zondag, dan is Koningsdag op zaterdag de 26e.
  koningsdag: { label: "Koningsdag", date: (y) => (new Date(y, 3, 27).getDay() === 0 ? new Date(y, 3, 26) : new Date(y, 3, 27)) },
  carnaval: { label: "Carnavalszondag", date: (y) => addDays(easterSunday(y), -49) },
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Eerstvolgende datum van een feestdag (vandaag telt mee), of null als het feest geen vaste dag heeft. */
export function holidayDate(slug: string | null | undefined, today = new Date()): { date: string; label: string } | null {
  const rule = slug ? RULES[slug] : undefined;
  if (!rule) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let d = rule.date(today.getFullYear());
  if (d < start) d = rule.date(today.getFullYear() + 1);
  return { date: iso(d), label: rule.label };
}

/** "25 december 2026" */
export function longDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}
