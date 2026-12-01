import type { PlanDetail } from "@/lib/types";
import { lineTotal } from "@/lib/planner/generate";

const cell = (v: string | number | null | undefined) => {
  const s = v === null || v === undefined ? "" : typeof v === "number" ? String(v).replace(".", ",") : v;
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV met puntkomma's en komma als decimaalteken, zodat Nederlandse Excel het direct goed opent. */
export function planToCsv(d: PlanDetail, catName: (s: string) => string): string {
  const header = ["Categorie", "Artikel", "Aantal", "Eenheid", "Kopen/huren", "Prijs per eenheid", "Geschat totaal", "Werkelijke kosten", "Prioriteit", "Geregeld", "Notitie"];
  const rows = d.items.map((i) => [catName(i.category), i.name, i.qty, i.unit, i.acquisition, i.unitPrice, lineTotal(i), i.actualCost, i.priority, i.checked ? "ja" : "nee", i.note]);
  return "﻿" + [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}
