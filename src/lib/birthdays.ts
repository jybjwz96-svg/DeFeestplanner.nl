import type { Person } from "./db/account";

/**
 * Verjaardagskalender voor "Mijn mensen" (alleen met account).
 * Rekent uit wanneer iemand jarig is, hoe oud diegene wordt en maakt een agenda-bestand
 * met elk jaar terugkerende verjaardagen en een herinnering een week vooraf.
 */
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export interface UpcomingBirthday {
  person: Person;
  date: string; // JJJJ-MM-DD (eerstvolgende)
  daysAway: number;
  /** Leeftijd die diegene wordt (null als het geboortejaar onbekend is). */
  turns: number | null;
}

/** Bestaat deze dag in deze maand? 29 februari mag (schrikkeljaar). */
export function validDayMonth(day: number, month: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/** Datum in een bepaald jaar; 29 februari valt in een gewoon jaar op 28 februari. */
function inYear(year: number, month: number, day: number): Date {
  const d = new Date(year, month - 1, day);
  return d.getMonth() === month - 1 ? d : new Date(year, month - 1, 28);
}

export function nextBirthday(p: Person, today: Date): UpcomingBirthday | null {
  if (!p.birthDay || !p.birthMonth || !validDayMonth(p.birthDay, p.birthMonth)) return null;
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let d = inYear(t.getFullYear(), p.birthMonth, p.birthDay);
  if (d < t) d = inYear(t.getFullYear() + 1, p.birthMonth, p.birthDay);
  const daysAway = Math.round((d.getTime() - t.getTime()) / 86400_000);
  const turns = p.birthYear ? d.getFullYear() - p.birthYear : null;
  return { person: p, date: iso(d), daysAway, turns: turns !== null && turns >= 0 && turns < 130 ? turns : null };
}

export function upcomingBirthdays(people: Person[], today: Date): UpcomingBirthday[] {
  return people
    .map((p) => nextBirthday(p, today))
    .filter((b): b is UpcomingBirthday => b !== null)
    .sort((a, b) => a.daysAway - b.daysAway || a.person.name.localeCompare(b.person.name, "nl"));
}

export function daysLabel(n: number): string {
  if (n === 0) return "Vandaag jarig! 🎉";
  if (n === 1) return "Morgen";
  if (n < 7) return `Over ${n} dagen`;
  if (n < 14) return "Over een week";
  if (n < 60) return `Over ${Math.round(n / 7)} weken`;
  return `Over ${Math.round(n / 30)} maanden`;
}

/**
 * Welk feest past bij deze verjaardag? Tot 12: kinderfeest, 13-17: tienerfeest, anders verjaardagsfeest.
 * Geeft een link naar de feestkeuze met datum alvast ingevuld.
 */
export function planPartyHref(b: UpcomingBirthday, partySlugs: Set<string>): string {
  const t = b.turns;
  let slug = "verjaardagsfeest";
  if (t !== null && t <= 12) slug = "kinderfeest";
  else if (t !== null && t <= 17) slug = "tienerfeest";
  if (!partySlugs.has(slug)) slug = "verjaardagsfeest";
  const q = new URLSearchParams({ datum: b.date, naam: t !== null ? `${b.person.name} wordt ${t}` : `Verjaardag ${b.person.name}` });
  return partySlugs.has(slug) ? `/feesten/${slug}?${q}` : `/feesten?${q}`;
}

const escapeIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Agenda-regels (VEVENT) voor alle verjaardagen: elk jaar terug, herinnering 7 dagen vooraf. */
export function birthdayEvents(people: Person[], now = new Date()): string[] {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines: string[] = [];
  for (const p of people) {
    if (!p.birthDay || !p.birthMonth || !validDayMonth(p.birthDay, p.birthMonth)) continue;
    // Startjaar: geboortejaar als bekend (agenda toont dan geen dubbele), anders dit jaar.
    const startYear = p.birthYear && p.birthYear >= 1900 ? p.birthYear : now.getFullYear();
    const start = inYear(startYear, p.birthMonth, p.birthDay);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    const leap = p.birthDay === 29 && p.birthMonth === 2;
    lines.push(
      "BEGIN:VEVENT",
      `UID:verjaardag-${p.id}@defeestplanners.nl`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${iso(start).replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${iso(end).replace(/-/g, "")}`,
      leap ? "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1" : "RRULE:FREQ=YEARLY",
      `SUMMARY:${escapeIcs(`🎂 ${p.name} jarig`)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "TRIGGER:-P7D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(`Over een week is ${p.name} jarig. Cadeau-ideeën staan in je account op defeestplanners.nl`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  return lines;
}

export const ICS_HEAD = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DeFeestplanners.nl//Feestagenda//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Mijn feestagenda (De Feestplanners)"];

/** Eén agenda-bestand met alle verjaardagen. */
export function birthdaysIcs(people: Person[], now = new Date()): string {
  return `${[...ICS_HEAD, ...birthdayEvents(people, now), "END:VCALENDAR"].join("\r\n")}\r\n`;
}

export { escapeIcs };
