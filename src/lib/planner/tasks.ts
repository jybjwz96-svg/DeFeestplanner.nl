import { GENERIC_TASKS } from "@/data/tasks";
import type { GeneratedTask, PartyType, PlanInput, PlanLine, TaskTemplate } from "@/lib/types";
import { matchesCondition } from "./quantity";

/** Stel de checklist samen op basis van feesttype en de artikelen in de planning. */
export function generateTasks(
  input: Pick<PlanInput, "guests" | "location" | "date">,
  partyType: PartyType | null,
  lines: Pick<PlanLine, "articleSlug" | "status">[],
): GeneratedTask[] {
  const needed = lines.filter((l) => l.status !== "niet_nodig");
  const slugs = new Set(needed.map((l) => l.articleSlug).filter(Boolean));
  const renting = needed.some((l) => l.status === "huren");
  const ctx = { guests: input.guests, location: input.location, date: input.date };

  const applies = (t: TaskTemplate) =>
    (!t.ifArticles || t.ifArticles.some((s) => slugs.has(s))) && (!t.ifRenting || renting) && matchesCondition(t.when, ctx);

  const seen = new Set<string>();
  const out: GeneratedTask[] = [];
  for (const t of [...GENERIC_TASKS, ...(partyType?.tasks ?? [])]) {
    if (!applies(t)) continue;
    const key = t.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ phase: t.phase, offsetDays: t.offsetDays, title: t.title, description: t.description ?? "" });
  }
  return out.sort((a, b) => a.offsetDays - b.offsetDays);
}

/* ---------------- Tijdlijn ---------------- */

export interface Milestone {
  id: string;
  label: string;
  /** Representatieve dag t.o.v. de feestdatum. */
  offset: number;
}

export const MILESTONES: Milestone[] = [
  { id: "w8", label: "8 weken vooraf", offset: -56 },
  { id: "w4", label: "4 weken vooraf", offset: -28 },
  { id: "w2", label: "2 weken vooraf", offset: -14 },
  { id: "w1", label: "1 week vooraf", offset: -7 },
  { id: "d1", label: "De dag voor het feest", offset: -1 },
  { id: "d0", label: "De feestdag", offset: 0 },
  { id: "na", label: "Opruimen en afronden", offset: 1 },
];

export function milestoneFor(offsetDays: number): Milestone {
  if (offsetDays <= -35) return MILESTONES[0];
  if (offsetDays <= -21) return MILESTONES[1];
  if (offsetDays <= -10) return MILESTONES[2];
  if (offsetDays <= -2) return MILESTONES[3];
  if (offsetDays === -1) return MILESTONES[4];
  if (offsetDays === 0) return MILESTONES[5];
  return MILESTONES[6];
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso + "T12:00:00Z") - Date.parse(fromIso + "T12:00:00Z")) / 86400000);
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }): string {
  return new Intl.DateTimeFormat("nl-NL", { ...opts, timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
}

export interface TimelineEntry {
  milestone: Milestone;
  /** Datum van de mijlpaal (null als de feestdatum nog onbekend is). */
  date: string | null;
  status: "verleden" | "nu" | "komend";
  tasks: { id: number; title: string; done: boolean; due: string | null; overdue: boolean }[];
}

/**
 * Bouw de tijdlijn rond de feestdatum. Taken waarvan de deadline al voorbij is
 * (bijvoorbeeld omdat je laat begint met plannen) worden als 'achterstallig' gemarkeerd.
 */
export function buildTimeline(
  date: string | null,
  tasks: { id: number; title: string; offsetDays: number; done: boolean }[],
  today: string = todayIso(),
): TimelineEntry[] {
  const entries = MILESTONES.map((m) => {
    const mDate = date ? addDays(date, m.offset) : null;
    return { milestone: m, date: mDate, status: "komend" as TimelineEntry["status"], tasks: [] as TimelineEntry["tasks"] };
  });
  for (const t of tasks) {
    const m = milestoneFor(t.offsetDays);
    const due = date ? addDays(date, t.offsetDays) : null;
    entries.find((e) => e.milestone.id === m.id)!.tasks.push({
      id: t.id,
      title: t.title,
      done: t.done,
      due,
      overdue: !!due && !t.done && due < today,
    });
  }
  if (date) {
    // De huidige fase is de laatste mijlpaal waarvan de datum vandaag of eerder is
    let currentIdx = -1;
    entries.forEach((e, i) => {
      if (e.date! <= today) currentIdx = i;
    });
    entries.forEach((e, i) => {
      e.status = i < currentIdx ? "verleden" : i === currentIdx ? "nu" : "komend";
    });
  }
  return entries;
}

/**
 * Wanneer moet een taak af, gezien vanaf vandaag? Voor het blok "Nu belangrijk".
 * Zonder feestdatum is er geen deadline (null).
 */
export function dueLabel(partyDate: string | null, offsetDays: number, today: string): { text: string; urgent: boolean } | null {
  if (!partyDate) return null;
  const d = daysBetween(today, addDays(partyDate, offsetDays));
  if (d < 0) return { text: "nu doen", urgent: true };
  if (d === 0) return { text: "vandaag", urgent: true };
  if (d === 1) return { text: "morgen", urgent: true };
  if (d <= 7) return { text: `over ${d} dagen`, urgent: true };
  if (d <= 31) return { text: `over ${Math.round(d / 7)} ${Math.round(d / 7) === 1 ? "week" : "weken"}`, urgent: false };
  return { text: `over ${Math.round(d / 30)} ${Math.round(d / 30) === 1 ? "maand" : "maanden"}`, urgent: false };
}
