import type { Plan } from "./types";
import type { Review } from "./db/account";

/**
 * Indeling en cijfers voor het persoonlijke feestdashboard, het archief en de statistieken.
 * Een feest is "afgerond" als de organisator dat aangaf, of als de datum voorbij is.
 */
export interface PlanLite {
  plan: Plan;
  items: { needed: number; settled: number };
  taskCount: number;
  tasksDone: number;
}

export function isFinished(p: Plan, review: Review | undefined, todayIso: string): boolean {
  return !!review?.finished || (!!p.date && p.date < todayIso);
}

export function splitPlans<T extends PlanLite>(plans: T[], reviews: Record<string, Review>, todayIso: string): { upcoming: T[]; finished: T[] } {
  const upcoming: T[] = [];
  const finished: T[] = [];
  for (const p of plans) (isFinished(p.plan, reviews[p.plan.id], todayIso) ? finished : upcoming).push(p);
  upcoming.sort((a, b) => (a.plan.date ?? "9999").localeCompare(b.plan.date ?? "9999"));
  finished.sort((a, b) => (b.plan.date ?? b.plan.createdAt).localeCompare(a.plan.date ?? a.plan.createdAt));
  return { upcoming, finished };
}

export function progress(p: PlanLite): number {
  const total = p.items.needed + p.taskCount;
  return total ? Math.round(((p.items.settled + p.tasksDone) / total) * 100) : 0;
}

export interface PartyStats {
  total: number;
  finished: number;
  upcoming: number;
  guests: number;
  topTypes: { slug: string; count: number }[];
  topStyles: { id: string; count: number }[];
  spent: number | null;
  avgRating: number | null;
  tasksDone: number;
  itemsSettled: number;
}

/** Totale uitgaven uit het budget van een planning ({ entries: [{ amount }] }). */
export function budgetSpent(data: unknown): number {
  const entries = (data as { entries?: { amount?: unknown }[] } | null)?.entries;
  if (!Array.isArray(entries)) return 0;
  return entries.reduce((sum, e) => sum + (typeof e?.amount === "number" && Number.isFinite(e.amount) && e.amount > 0 ? e.amount : 0), 0);
}

export function partyStats(plans: PlanLite[], reviews: Record<string, Review>, budgets: Record<string, unknown>, todayIso: string): PartyStats {
  const { upcoming, finished } = splitPlans(plans, reviews, todayIso);
  const count = <K extends string>(keys: K[]) => {
    const m = new Map<K, number>();
    for (const k of keys) if (k) m.set(k, (m.get(k) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  };
  const ratings = Object.values(reviews)
    .map((r) => r.rating)
    .filter((r): r is number => typeof r === "number");
  const spentList = Object.values(budgets).map(budgetSpent);
  const spent = spentList.some((x) => x > 0) ? Math.round(spentList.reduce((a, b) => a + b, 0) * 100) / 100 : null;
  return {
    total: plans.length,
    finished: finished.length,
    upcoming: upcoming.length,
    guests: finished.reduce((a, p) => a + p.plan.guests, 0),
    topTypes: count(plans.map((p) => p.plan.partyType ?? "eigen-feest")).map(([slug, n]) => ({ slug, count: n })),
    topStyles: count(plans.map((p) => p.plan.style).filter(Boolean)).map(([id, n]) => ({ id, count: n })),
    spent,
    avgRating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
    tasksDone: plans.reduce((a, p) => a + p.tasksDone, 0),
    itemsSettled: plans.reduce((a, p) => a + p.items.settled, 0),
  };
}
