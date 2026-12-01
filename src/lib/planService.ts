import type { Article, PlanInput, PlanLine } from "@/lib/types";
import { getPartyType, listArticles } from "@/lib/db/catalog";
import { addItem, createPlan, getPlan, updateItem } from "@/lib/db/plans";
import { generateProposal } from "@/lib/planner/generate";
import { generateTasks } from "@/lib/planner/tasks";
import { chooseAcquisition, computeQty } from "@/lib/planner/quantity";
import { ApiError } from "@/lib/api";

/**
 * Prijzen van catalogusartikelen komen altijd uit de database, nooit uit de
 * browser. Zo blijft de richtprijs consistent, ook als de client iets anders stuurt.
 */
export function normalizeLine(line: PlanLine, bySlug: Map<string, Article>, sourcing: PlanInput["sourcing"]): PlanLine {
  if (!line.articleSlug) return { ...line, source: line.source === "voorstel" ? "handmatig" : line.source };
  const art = bySlug.get(line.articleSlug);
  if (!art) throw new ApiError(422, `Onbekend artikel: ${line.articleSlug}`);
  let acquisition = line.acquisition;
  let unitPrice: number;
  if (acquisition === "kopen" && art.buyPrice !== null) unitPrice = art.buyPrice;
  else if (acquisition === "huren" && art.rentPrice !== null) unitPrice = art.rentPrice;
  else ({ acquisition, unitPrice } = chooseAcquisition(art, sourcing));
  return { ...line, name: art.name, category: art.category, unit: art.unit, acquisition, unitPrice };
}

export async function createPlanFromRequest(ownerId: string, input: PlanInput, lines: PlanLine[] | undefined, customCategories: string[] = [], activities: string[] = []) {
  const party = input.partyType ? await getPartyType(input.partyType) : null;
  if (input.partyType && !party) throw new ApiError(422, "Onbekend feesttype.");
  const articles = await listArticles();
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const finalLines = lines ? lines.map((l) => normalizeLine(l, bySlug, input.sourcing)) : generateProposal(input, party, articles).lines;
  const tasks = [
    ...generateTasks(input, party, finalLines),
    ...activities.map((a) => ({ phase: "tijdens" as const, offsetDays: 0, title: `Activiteit: ${a}`, description: "" })),
  ];
  return createPlan(ownerId, input, finalLines, tasks, customCategories);
}

/** Voeg een catalogusartikel toe met een berekend aantal (dubbele worden samengevoegd). */
export async function addArticleToPlan(planId: string, slug: string, qty?: number, acquisition?: PlanLine["acquisition"]) {
  const detail = await getPlan(planId);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const articles = await listArticles();
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const art = bySlug.get(slug);
  if (!art) throw new ApiError(422, "Onbekend artikel.");
  const base = chooseAcquisition(art, detail.plan.sourcing);
  const line = normalizeLine(
    {
      articleSlug: slug, name: art.name, category: art.category, unit: art.unit,
      qty: qty ?? computeQty(art.qty, detail.plan.guests),
      acquisition: acquisition ?? base.acquisition, unitPrice: base.unitPrice,
      priority: "aanbevolen", note: "", source: "handmatig",
    },
    bySlug,
    detail.plan.sourcing,
  );
  return addItem(planId, line);
}

/** Herbereken aantallen van catalogusartikelen na een wijziging van het aantal gasten. */
export async function recalculateQuantities(planId: string): Promise<number> {
  const detail = await getPlan(planId);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const party = detail.plan.partyType ? await getPartyType(detail.plan.partyType) : null;
  const bySlug = new Map((await listArticles()).map((a) => [a.slug, a]));
  let changed = 0;
  for (const item of detail.items) {
    if (!item.articleSlug || item.source === "handmatig") continue;
    const art = bySlug.get(item.articleSlug);
    if (!art) continue;
    const rule = party?.items.find((i) => i.article === art.slug)?.qty ?? art.qty;
    const qty = computeQty(rule, detail.plan.guests);
    if (qty !== item.qty) {
      await updateItem(planId, item.id, { qty });
      changed++;
    }
  }
  return changed;
}
