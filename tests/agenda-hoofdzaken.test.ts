import { describe, expect, it } from "vitest";
import { planToIcs, agendaTasks } from "@/lib/export/ics";
import { GENERIC_TASKS } from "@/data/tasks";
import type { PlanTask } from "@/lib/types";

const tasks: PlanTask[] = GENERIC_TASKS.map((t, i) => ({ id: i + 1, planId: "p", phase: t.phase, title: t.title, description: t.description ?? "", offsetDays: t.offsetDays, done: false, assignee: "", source: "voorstel" }));

describe("agenda: alleen de hoofdzaken", () => {
  it("zet maximaal een handvol afspraken in de agenda", () => {
    const ics = planToIcs({ id: "p", name: "Sem wordt 7", date: "2027-06-01" }, tasks, "2027-01-01", "", [{ status: "kopen", done: false, name: "Slingers", articleSlug: "slinger", category: "decoratie" }])!;
    const n = ics.split("BEGIN:VEVENT").length - 1;
    expect(n).toBeLessThanOrEqual(9);
    for (const w of ["Gastenlijst", "Uitnodigingen", "Menu", "Cadeauwensen", "Spullen bestellen"]) expect(ics).toContain(w);
    expect(ics).not.toContain("Draaiboek");
    expect(ics).not.toContain("Dieetwensen");
  });

  it("eigen taken komen er altijd in, afgevinkte niet", () => {
    const own: PlanTask = { ...tasks[0], id: 999, title: "Springkussen ophalen", offsetDays: -2, source: "handmatig" };
    const done = { ...tasks[1], done: true };
    const list = agendaTasks([own, done]);
    expect(list.map((t) => t.id)).toEqual([999]);
  });
});
