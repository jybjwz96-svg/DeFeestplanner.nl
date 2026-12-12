import type { Person } from "./db/account";
import type { Reminder } from "./db/accountExtra";
import { ICS_HEAD, birthdayEvents, escapeIcs, nextBirthday } from "./birthdays";

/**
 * Persoonlijke feestagenda (alleen met account): feesten, eigen herinneringen en verjaardagen
 * op één tijdlijn, plus één agenda-bestand voor je telefoon.
 */
export interface AgendaPlan {
  id: string;
  name: string;
  date: string | null;
}

export interface AgendaItem {
  key: string;
  date: string; // JJJJ-MM-DD
  time: string;
  kind: "feest" | "verjaardag" | "herinnering";
  title: string;
  href: string;
  /** Bij herinneringen: het id (om af te vinken). */
  reminderId?: string;
  planName?: string;
  done?: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function agendaItems(plans: AgendaPlan[], reminders: Reminder[], people: Person[], today: Date, horizonDays = 365): AgendaItem[] {
  const from = iso(today);
  const to = iso(addDays(today, horizonDays));
  const names = new Map(plans.map((p) => [p.id, p.name]));
  const items: AgendaItem[] = [];
  for (const p of plans) if (p.date && p.date >= from && p.date <= to) items.push({ key: `f-${p.id}`, date: p.date, time: "", kind: "feest", title: p.name, href: `/planning/${p.id}` });
  for (const r of reminders)
    if (!r.done && r.date <= to)
      items.push({
        key: `h-${r.id}`,
        date: r.date,
        time: r.time,
        kind: "herinnering",
        title: r.title,
        href: r.planId ? `/planning/${r.planId}` : "/account/herinneringen",
        reminderId: r.id,
        planName: r.planId ? names.get(r.planId) : undefined,
        done: r.done,
      });
  for (const person of people) {
    const b = nextBirthday(person, today);
    if (b && b.date <= to) items.push({ key: `v-${person.id}`, date: b.date, time: "", kind: "verjaardag", title: b.turns !== null ? `${person.name} wordt ${b.turns}` : `${person.name} jarig`, href: "/account/mensen" });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.title.localeCompare(b.title, "nl"));
}

const compact = (d: string) => d.replace(/-/g, "");
const nextDay = (d: string) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10);
};

/** Agenda-bestand met feesten, herinneringen (met instelbaar waarschuwmoment) en verjaardagen. */
export function accountIcs(plans: AgendaPlan[], reminders: Reminder[], people: Person[], siteUrl: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const names = new Map(plans.map((p) => [p.id, p.name]));
  const lines = [...ICS_HEAD];
  for (const p of plans) {
    if (!p.date) continue;
    lines.push(
      "BEGIN:VEVENT",
      `UID:feest-${p.id}@defeestplanners.nl`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(p.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(p.date))}`,
      `SUMMARY:${escapeIcs(`🎉 ${p.name}`)}`,
      `URL:${siteUrl}/planning/${p.id}`,
      "BEGIN:VALARM",
      "TRIGGER:-P7D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(`Over een week: ${p.name}. Bekijk je checklist op defeestplanners.nl`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  for (const r of reminders) {
    if (r.done) continue;
    const timed = /^\d{2}:\d{2}$/.test(r.time);
    const label = r.planId && names.get(r.planId) ? `${r.title} (${names.get(r.planId)})` : r.title;
    lines.push(
      "BEGIN:VEVENT",
      `UID:herinnering-${r.id}@defeestplanners.nl`,
      `DTSTAMP:${stamp}`,
      timed ? `DTSTART;TZID=Europe/Amsterdam:${compact(r.date)}T${r.time.replace(":", "")}00` : `DTSTART;VALUE=DATE:${compact(r.date)}`,
      timed ? `DURATION:PT30M` : `DTEND;VALUE=DATE:${compact(nextDay(r.date))}`,
      `SUMMARY:${escapeIcs(`⏰ ${label}`)}`,
      "BEGIN:VALARM",
      r.alertDays > 0 ? `TRIGGER:-P${r.alertDays}D` : timed ? "TRIGGER:-PT30M" : "TRIGGER:PT9H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(label)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push(...birthdayEvents(people, now), "END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

/** Handige herinneringen bij een feest, berekend vanaf de feestdatum. */
export const SUGGESTED_REMINDERS: { title: string; kind: Reminder["kind"]; offset: number }[] = [
  { title: "Locatie en verhuur reserveren", kind: "reserveren", offset: -42 },
  { title: "Uitnodigingen versturen", kind: "uitnodigingen", offset: -21 },
  { title: "Online bestellingen plaatsen", kind: "inkopen", offset: -10 },
  { title: "Boodschappen doen", kind: "inkopen", offset: -2 },
  { title: "Versiering ophangen en klaarzetten", kind: "voorbereiden", offset: -1 },
];

export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return iso(new Date(y, m - 1, d + days));
}
