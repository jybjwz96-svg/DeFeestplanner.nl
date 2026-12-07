import type { Plan, PlanLine, PlanTask } from "@/lib/types";
import { addDays } from "@/lib/planner/tasks";
import { deadlines } from "@/lib/reminders";
import { isSupermarket } from "@/lib/planner/insights";

/**
 * Agendabestand (.ics) met de openstaande taken als hele-dag-afspraken, plus het feest zelf.
 * Werkt in Google Agenda, Apple Agenda en Outlook, zonder e-mailserver of account.
 * Taken in het verleden laten we weg. Elke afspraak krijgt een melding om 9:00 die dag, zodat je telefoon
 * je op tijd herinnert (zonder e-mail). Met artikelen erbij komen er ook "bestel nu"- en "reserveer nu"-momenten in.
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

export function planToIcs(plan: Pick<Plan, "id" | "name" | "date">, tasks: PlanTask[], today: string, planUrl = "", items: Pick<PlanLine, "status" | "done" | "name" | "articleSlug" | "category">[] = []): string | null {
  if (!plan.date) return null;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DeFeestplanners.nl//Planning//NL", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(plan.name)}`];
  lines.push(...event(`${plan.id}-feest`, plan.date, `🎉 ${plan.name}`, planUrl ? `Je planning: ${planUrl}` : "", stamp));
  for (const t of tasks) {
    if (t.done) continue;
    const date = addDays(plan.date, t.offsetDays);
    if (date < today || t.offsetDays === 0) continue;
    const desc = [t.description, t.assignee && `Wie: ${t.assignee}`, planUrl && `Planning: ${planUrl}`].filter(Boolean).join("\n");
    lines.push(...event(`${plan.id}-taak-${t.id}`, date, `${t.title} (${plan.name})`, desc, stamp));
  }
  const d = deadlines(plan.date);
  const moment = (id: string, kind: PlanLine["status"], deadline: string, verb: string) => {
    const list = items.filter((i) => i.status === kind && !i.done && !(kind === "kopen" && isSupermarket(i)));
    if (!list.length) return;
    const date = deadline < today ? addDays(today, 1) : deadline;
    if (date >= plan.date!) return;
    const desc = [`${verb}: ${list.map((i) => i.name).join(", ")}`, planUrl && `Planning: ${planUrl}`].filter(Boolean).join("\n");
    lines.push(...event(`${plan.id}-${id}`, date, `${verb} voor ${plan.name}`, desc, stamp));
  };
  if (d) {
    moment("bestellen", "kopen", d.order, "Bestel nu");
    moment("reserveren", "huren", d.rent, "Reserveer nu");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
