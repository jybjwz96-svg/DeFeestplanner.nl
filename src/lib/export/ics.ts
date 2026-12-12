import type { Plan, PlanLine, PlanTask } from "@/lib/types";
import { addDays } from "@/lib/planner/tasks";
import { deadlines } from "@/lib/reminders";
import { isSupermarket } from "@/lib/planner/insights";

/**
 * Agendabestand (.ics) met alleen de belangrijkste openstaande taken als hele-dag-afspraken, plus het feest zelf.
 * Werkt in Google Agenda, Apple Agenda en Outlook, zonder e-mailserver of account.
 * Taken in het verleden laten we weg. Elke afspraak krijgt een melding om 9:00 die dag, zodat je telefoon
 * je op tijd herinnert (zonder e-mail). Met artikelen erbij komt er één bestel- en reserveermoment bij.
 */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ymd = (iso: string) => iso.replace(/-/g, "");

/** Regels langer dan 75 tekens vouwen, zoals de standaard (RFC 5545) vraagt. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

function event(uid: string, date: string, summary: string, description: string, stamp: string): string[] {
  return [
    "BEGIN:VEVENT",
    `UID:${uid}@defeestplanners.nl`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(date)}`,
    `DTEND;VALUE=DATE:${ymd(addDays(date, 1))}`,
    `SUMMARY:${esc(summary)}`,
    ...(description ? [`DESCRIPTION:${esc(description)}`] : []),
    "TRANSP:TRANSPARENT",
    // Melding om 9:00 op de dag zelf (hele-dag-afspraak begint om 0:00)
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(summary)}`,
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
  ];
}

const KEY = /gastenlijst|uitnodiging|menu|catering|cadeau|wenslijst|locatie|verse boodschappen/i;
const GIFT = /cadeau|wenslijst/i;

/** De taken die in de agenda komen: open hoofdtaken (niet op de feestdag zelf) en eigen taken. */
export function agendaTasks(tasks: PlanTask[]): PlanTask[] {
  return tasks.filter((t) => !t.done && t.offsetDays !== 0 && (t.source === "handmatig" || (KEY.test(t.title) && !/dieet|allergie/i.test(t.title))));
}

export function planToIcs(plan: Pick<Plan, "id" | "name" | "date">, tasks: PlanTask[], today: string, planUrl = "", items: Pick<PlanLine, "status" | "done" | "name" | "articleSlug" | "category">[] = []): string | null {
  if (!plan.date) return null;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DeFeestplanners.nl//Planning//NL", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(plan.name)}`];
  lines.push(...event(`${plan.id}-feest`, plan.date, `🎉 ${plan.name}`, planUrl ? `Je planning: ${planUrl}` : "", stamp));
  // Alleen de hoofdzaken, geen 30+ afspraken: gastenlijst, uitnodiging, eten, cadeauwensen,
  // locatie en de verse boodschappen, plus taken die je zelf toevoegde. Eén bestelmoment voor spullen.
  const keyTasks = agendaTasks(tasks);
  for (const t of keyTasks) {
    const date = addDays(plan.date, t.offsetDays);
    if (date < today) continue;
    const desc = [t.description, t.assignee && `Wie: ${t.assignee}`, planUrl && `Planning: ${planUrl}`].filter(Boolean).join("\n");
    lines.push(...event(`${plan.id}-taak-${t.id}`, date, `${t.title} (${plan.name})`, desc, stamp));
  }
  if (!tasks.some((t) => GIFT.test(t.title))) {
    const date = addDays(plan.date, -28);
    if (date >= today) lines.push(...event(`${plan.id}-cadeauwensen`, date, `Cadeauwensen delen (${plan.name})`, ["Maak een wenslijst of vraag naar cadeauwensen, zodat gasten weten wat ze kunnen geven.", planUrl && `Planning: ${planUrl}`].filter(Boolean).join("\n"), stamp));
  }
  const d = deadlines(plan.date);
  if (d) {
    const list = items.filter((i) => (i.status === "huren" || (i.status === "kopen" && !isSupermarket(i))) && !i.done);
    const deadline = list.some((i) => i.status === "huren") ? d.rent : d.order;
    const date = deadline < today ? addDays(today, 1) : deadline;
    if (list.length && date < plan.date) {
      const desc = [`Bestel of reserveer: ${list.map((i) => i.name).join(", ")}`, planUrl && `Planning: ${planUrl}`].filter(Boolean).join("\n");
      lines.push(...event(`${plan.id}-bestellen`, date, `Spullen bestellen en reserveren voor ${plan.name}`, desc, stamp));
    }
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
