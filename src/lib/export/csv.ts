import type { PlanDetail } from "@/lib/types";
import { ITEM_STATUSES, TASK_PHASES, unitLabel } from "@/lib/types";
import { addDays } from "@/lib/planner/tasks";

const cell = (v: string | number | null | undefined) => {
  const s = v === null || v === undefined ? "" : typeof v === "number" ? String(v).replace(".", ",") : v;
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (rows: (string | number | null)[][]) => "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
const statusLabel = (s: string) => ITEM_STATUSES.find((x) => x.id === s)?.label ?? s;

/** Artikelen als CSV (puntkomma's, opent direct goed in Nederlandse Excel). Alleen wat nodig is. */
export function itemsToCsv(d: PlanDetail, catName: (s: string) => string): string {
  const rows = d.items
    .filter((i) => i.status !== "niet_nodig")
    .map((i) => [catName(i.category), i.name, i.qty, unitLabel(i.unit, i.qty), statusLabel(i.status), i.done || i.status === "in_bezit" ? "ja" : "nee", i.priority, i.note]);
  return toCsv([["Categorie", "Artikel", "Aantal", "Eenheid", "Status", "Geregeld", "Prioriteit", "Notitie"], ...rows]);
}

/** Takenlijst als CSV, met datums als de feestdatum bekend is. */
export function tasksToCsv(d: PlanDetail): string {
  const rows = [...d.tasks]
    .sort((a, b) => a.offsetDays - b.offsetDays)
    .map((t) => [
      d.plan.date ? addDays(d.plan.date, t.offsetDays) : "",
      TASK_PHASES.find((p) => p.id === t.phase)?.label ?? t.phase,
      t.title,
      t.assignee,
      t.done ? "ja" : "nee",
    ]);
  return toCsv([["Datum", "Fase", "Taak", "Wie", "Klaar"], ...rows]);
}
