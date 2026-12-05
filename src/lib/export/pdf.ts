import type { PlanDetail } from "@/lib/types";
import { ITEM_STATUSES, unitLabel } from "@/lib/types";
import { buildTimeline, formatDate } from "@/lib/planner/tasks";
import { planStats } from "@/lib/planner/insights";

export type PdfPart = "alles" | "artikelen" | "taken";

const STATUS = Object.fromEntries(ITEM_STATUSES.map((s) => [s.id, s.label])) as Record<string, string>;
const ACCENT: [number, number, number] = [194, 100, 60];
const INK: [number, number, number] = [43, 36, 32];
const MUTED: [number, number, number] = [138, 125, 114];

/**
 * Maakt een nette PDF van de planning (in de browser, zonder server) en start de download.
 * Bevat alleen artikelen die nodig zijn (niet "niet nodig") en de taken.
 */
export async function downloadPlanPdf(d: PlanDetail, catName: (s: string) => string, part: PdfPart = "alles") {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const M = 16;
  let y = M;

  const ensure = (h: number) => {
    if (y + h > 297 - M) {
      doc.addPage();
      y = M;
    }
  };
  const text = (s: string, x: number, size = 10, color = INK, style: "normal" | "bold" = "normal") => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(s, x, y);
  };
  const box = (x: number, checked: boolean) => {
    doc.setDrawColor(...MUTED);
    doc.setLineWidth(0.3);
    doc.rect(x, y - 3.2, 3.6, 3.6);
    if (checked) {
      doc.setDrawColor(111, 133, 96);
      doc.setLineWidth(0.6);
      doc.line(x + 0.7, y - 1.4, x + 1.6, y - 0.3);
      doc.line(x + 1.6, y - 0.3, x + 3.1, y - 2.8);
    }
  };
  const wrap = (s: string, width: number) => doc.splitTextToSize(s, width) as string[];

  // Kop
  const { plan } = d;
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, W, 4, "F");
  y = 18;
  text("DeFeestplanners.nl", M, 9, ACCENT, "bold");
  y += 9;
  text(plan.name, M, 22, INK, "bold");
  y += 7;
  const meta = [
    plan.date ? formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Datum nog niet bekend",
    `${plan.guests} gasten`,
    { binnen: "binnen", buiten: "buiten", beide: "binnen en buiten" }[plan.location],
    plan.areaM2 ? `${plan.areaM2} m²` : "",
  ].filter(Boolean);
  text(meta.join("  ·  "), M, 10, MUTED);
  y += 6;
  const stats = planStats(d.items);
  text(`Voortgang: ${stats.percent}% geregeld (${stats.settled} van ${stats.needed} artikelen) · ${d.tasks.filter((t) => t.done).length} van ${d.tasks.length} taken klaar`, M, 9, MUTED);
  y += 10;

  if (part !== "taken") {
    text("Artikelen", M, 14, INK, "bold");
    y += 7;
    const items = d.items.filter((i) => i.status !== "niet_nodig");
    const cats = [...new Set(items.map((i) => i.category))];
    for (const c of cats) {
      ensure(14);
      text(catName(c).toUpperCase(), M, 8, ACCENT, "bold");
      y += 5;
      for (const i of items.filter((x) => x.category === c)) {
        const nameLines = wrap(i.name, 100);
        ensure(5 * nameLines.length + 1);
        box(M, i.done || i.status === "in_bezit");
        text(`${i.qty} ${unitLabel(i.unit, i.qty)}`, M + 6, 10, INK, "bold");
        nameLines.forEach((ln, idx) => {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(...INK);
          doc.text(ln, M + 34, y + idx * 4.6);
        });
        text(STATUS[i.status] ?? i.status, W - M - 28, 9, MUTED);
        y += 4.6 * nameLines.length + 1.6;
      }
      y += 3;
    }
    y += 4;
  }

  if (part !== "artikelen") {
    ensure(20);
    text("Takenlijst en tijdlijn", M, 14, INK, "bold");
    y += 7;
    const byId = new Map(d.tasks.map((t) => [t.id, t]));
    for (const e of buildTimeline(plan.date, d.tasks)) {
      if (!e.tasks.length) continue;
      ensure(14);
      text(`${e.milestone.label}${e.date ? `  ·  ${formatDate(e.date)}` : ""}`, M, 9, ACCENT, "bold");
      y += 5;
      for (const t of e.tasks) {
        const task = byId.get(t.id)!;
        const lines = wrap(t.title + (task.assignee ? `  (${task.assignee})` : ""), W - 2 * M - 8);
        ensure(5 * lines.length + 1);
        box(M, t.done);
        lines.forEach((ln, idx) => {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(...(t.done ? MUTED : INK));
          doc.text(ln, M + 6, y + idx * 4.6);
        });
        y += 4.6 * lines.length + 1.6;
      }
      y += 3;
    }
  }

  // Voettekst op elke pagina
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Gemaakt met DeFeestplanners.nl  ·  pagina ${p} van ${pages}`, M, 297 - 8);
  }

  const base = plan.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "feestplanning";
  doc.save(`${base}${part === "alles" ? "" : `-${part}`}.pdf`);
}
