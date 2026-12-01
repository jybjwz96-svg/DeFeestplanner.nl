import type { Acquisition, Article, ItemCondition, LocationKind, QtyRule, Sourcing } from "@/lib/types";

/** Aanbevolen aantal op basis van een hoeveelheidsregel en het aantal gasten. */
export function computeQty(rule: QtyRule, guests: number): number {
  const g = Math.max(0, guests);
  let qty = Math.ceil(rule.base + rule.perGuest * g - 1e-9);
  if (rule.min !== undefined) qty = Math.max(qty, rule.min);
  if (rule.max !== undefined) qty = Math.min(qty, rule.max);
  if (rule.roundTo && rule.roundTo > 1) qty = Math.ceil(qty / rule.roundTo) * rule.roundTo;
  return Math.max(1, qty);
}

/** Kies kopen of huren voor een artikel, gegeven de voorkeur van de gebruiker. */
export function chooseAcquisition(article: Article, sourcing: Sourcing): { acquisition: Acquisition; unitPrice: number } {
  const { buyPrice: buy, rentPrice: rent } = article;
  let acq: "kopen" | "huren";
  if (buy === null && rent === null) return { acquisition: "regelen", unitPrice: 0 };
  if (buy === null) acq = "huren";
  else if (rent === null) acq = "kopen";
  else if (sourcing === "kopen") acq = "kopen";
  else if (sourcing === "huren") acq = "huren";
  else acq = rent < buy ? "huren" : "kopen";
  const price = acq === "kopen" ? buy! : rent!;
  if (price === 0) return { acquisition: article.category === "praktisch" ? "regelen" : "zelf", unitPrice: 0 };
  return { acquisition: acq, unitPrice: price };
}

export function isWinter(date: string | null): boolean {
  if (!date) return false;
  const m = new Date(date + "T12:00:00").getMonth() + 1;
  return m >= 11 || m <= 2;
}

export function isSummer(date: string | null): boolean {
  if (!date) return false;
  const m = new Date(date + "T12:00:00").getMonth() + 1;
  return m >= 5 && m <= 9;
}

/** Voldoet een feest aan de voorwaarde van een artikel of taak? */
export function matchesCondition(
  cond: ItemCondition | undefined,
  ctx: { guests: number; location: LocationKind; date: string | null },
): boolean {
  if (!cond) return true;
  if (cond.location && !cond.location.includes(ctx.location)) return false;
  if (cond.minGuests !== undefined && ctx.guests < cond.minGuests) return false;
  if (cond.maxGuests !== undefined && ctx.guests > cond.maxGuests) return false;
  if (cond.winter && !isWinter(ctx.date)) return false;
  if (cond.summer && !isSummer(ctx.date)) return false;
  return true;
}

export const euro = (n: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);

export const round2 = (n: number) => Math.round(n * 100) / 100;
