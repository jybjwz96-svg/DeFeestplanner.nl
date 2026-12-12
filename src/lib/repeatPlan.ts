import type { GeneratedTask, PlanDetail, PlanInput, PlanLine } from "./types";
import type { Review } from "./db/account";

/**
 * "Feest herhalen" (alleen met account): maak van een feest met één tik een nieuwe planning voor volgend jaar.
 * - Datum schuift een jaar op; "Sem wordt 6" wordt "Sem wordt 7".
 * - Alle spullen en taken staan weer open (wat je al in huis had, blijft "in huis").
 * - De lessen uit je terugblik ("volgende keer anders") staan bovenaan bij je wensen.
 */
const pad = (n: number) => String(n).padStart(2, "0");

export function nextYearDate(date: string | null): string | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [y, m, d] = date.split("-").map(Number);
  const day = m === 2 && d === 29 ? 28 : d;
  return `${y + 1}-${pad(m)}-${pad(day)}`;
}

/** Verhoog een leeftijd in de naam: "Sem wordt 6" -> "Sem wordt 7", "Lisa 30 jaar" -> "Lisa 31 jaar", "Jubileum 2026" -> "Jubileum 2027". */
export function nextYearName(name: string): string {
  let out = name.replace(/\b(wordt|word|is)\s+(\d{1,3})\b/i, (_m, w: string, n: string) => `${w} ${Number(n) + 1}`);
  if (out === name) out = name.replace(/\b(\d{1,3})\s*(jaar|jarig)\b/i, (_m, n: string, w: string) => `${Number(n) + 1} ${w}`);
  if (out === name) out = name.replace(/\b(20\d{2})\b/, (_m, y: string) => String(Number(y) + 1));
  return out.slice(0, 120);
}

export function repeatPlan(detail: PlanDetail, review: Review | null): { input: PlanInput; lines: PlanLine[]; tasks: GeneratedTask[]; customCategories: string[] } {
  const p = detail.plan;
  const lesson = review?.better?.trim();
  const wishes = lesson ? `Tips van vorige keer: ${lesson}${p.wishes ? `\n\n${p.wishes}` : ""}`.slice(0, 2000) : p.wishes;
  const input: PlanInput = {
    partyType: p.partyType,
    name: nextYearName(p.name),
    description: p.description,
    date: nextYearDate(p.date),
    guests: p.guests,
    location: p.location,
    areaM2: p.areaM2,
    style: p.style,
    wishes,
    organizer: p.organizer,
  };
  const lines: PlanLine[] = detail.items.map((i) => ({
    articleSlug: i.articleSlug,
    name: i.name,
    category: i.category,
    qty: i.qty,
    qtyManual: i.qtyManual,
    unit: i.unit,
    status: i.status === "besteld" ? "kopen" : i.status,
    done: i.status === "in_bezit" ? i.done : false,
    priority: i.priority,
    note: i.note,
    source: i.source,
  }));
  const tasks: GeneratedTask[] = detail.tasks.map((t) => ({ phase: t.phase, offsetDays: t.offsetDays, title: t.title, description: t.description }));
  return { input, lines, tasks, customCategories: detail.customCategories };
}
