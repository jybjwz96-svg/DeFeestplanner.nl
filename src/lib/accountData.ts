import "server-only";
import { listPlansForOwner, type PlanSummary } from "./db/plans";
import { listReviews, type Review } from "./db/account";
import { listPartyTypes } from "./db/catalog";
import type { PartyType } from "./types";

/** Gegevens die bijna elke accountpagina nodig heeft. Fouten (tabel ontbreekt) = leeg. */
export async function loadAccountPlans(accountId: string): Promise<{ plans: PlanSummary[]; reviews: Record<string, Review>; parties: Map<string, PartyType> }> {
  const [plans, parties] = await Promise.all([listPlansForOwner(accountId).catch(() => [] as PlanSummary[]), listPartyTypes()]);
  const reviews = await listReviews(plans.map((p) => p.plan.id)).catch(() => ({}) as Record<string, Review>);
  return { plans, reviews, parties: new Map(parties.map((p) => [p.slug, p])) };
}
