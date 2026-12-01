import type { Article, PlanInput, PlanLine } from "@/lib/types";
import { getPartyType, listArticles } from "@/lib/db/catalog";
import { addItem, createPlan, getPlan, updateItem } from "@/lib/db/plans";
import { generateProposal, lineFromArticle, recalcLines } from "@/lib/planner/generate";
import { generateTasks } from "@/lib/planner/tasks";
import { isSame } from "@/lib/planner/insights";
import { ApiError } from "@/lib/api";

/**
 * Naam, categorie en eenheid van catalogusartikelen komen altijd uit de catalogus,
 * niet uit de browser. Zo blijven artikelgegevens centraal beheerd.
 */
export function normalizeLine(line: PlanLine, bySlug: Map<string, Article>): PlanLine {
  if (!line.articleSlug) return { ...line, source: line.source === "voorstel" ? "handmatig" : line.source };
  const art = bySlug.get(line.articleSlug);
  if (!art) throw new ApiError(422, `Onbekend artikel: ${line.articleSlug}`);
  return { ...line, name: art.name, category: art.category, unit: art.unit };
}

/** Dubbele catalogusartikelen samenvoegen (hoogste aantal, eerste status). */
function dedupe(lines: PlanLine[]): PlanLine[] {
  const out: PlanLine[] = [];
  for (const l of lines) {
    const prev = l.articleSlug ? out.find((o) => o.articleSlug === l.articleSlug) : undefined;
    if (prev) prev.qty = Math.max(prev.qty, l.qty);
    else out.push({ ...l });
  }
  return out;
}

export async function createPlanFromRequest(ownerId: string, input: PlanInput, lines: PlanLine[] | undefined, customCategories: string[] = [], activities: string[] = []) {
  const party = input.partyType ? await getPartyType(input.partyType) : null;
  if (input.partyType && !party) throw new ApiError(422, "Onbekend feesttype.");
  const articles = await listArticles();
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const finalLines = lines ? dedupe(lines.map((l) => normalizeLine(l, bySlug))) : generateProposal(input, party, articles).lines;
  const tasks = [
    ...generateTasks(input, party, finalLines),
    ...activities.map((a) => ({ phase: "tijdens" as const, offsetDays: 0, title: `Activiteit: ${a}`, description: "" })),
  ];
  return createPlan(ownerId, input, finalLines, tasks, customCategories);
}

/** Voeg een catalogusartikel toe met een berekend aantal (dubbele worden samengevoegd). */
export async function addArticleToPlan(planId: string, slug: string, qty?: number) {
  const detail = await getPlan(planId);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const art = (await listArticles()).find((a) => a.slug === slug);
  if (!art) throw new ApiError(422, "Onbekend artikel.");
  const line = lineFromArticle(art, detail.plan, "aanbevolen", { source: "handmatig" });
  return addItem(planId, qty !== undefined ? { ...line, qty, qtyManual: true } : line);
}

/** Voeg een eigen artikel toe; weiger als er al een artikel met (vrijwel) dezelfde naam is. */
export async function addCustomItem(planId: string, line: PlanLine) {
  const detail = await getPlan(planId);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const existing = detail.items.find((i) => isSame({ articleSlug: null, name: i.name }, { articleSlug: null, name: line.name }));
  if (existing) throw new ApiError(409, `"${existing.name}" staat al op je lijst. Pas daar het aantal aan.`);
  return addItem(planId, { ...line, articleSlug: null, source: "handmatig" });
}

/** Herbereken aanbevolen aantallen na een wijziging van gasten of ruimte. */
export async function recalculateQuantities(planId: string): Promise<number> {
  const detail = await getPlan(planId);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const party = detail.plan.partyType ? await getPartyType(detail.plan.partyType) : null;
  const updated = recalcLines(detail.items, detail.plan, party, await listArticles());
  let changed = 0;
  for (const item of updated) {
    const before = detail.items.find((i) => i.id === item.id)!;
    if (before.qty !== item.qty) {
      await updateItem(planId, item.id, { qty: item.qty });
      changed++;
    }
  }
  return changed;
}
