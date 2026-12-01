import type { Article, ItemCondition, LocationKind, QtyRule } from "@/lib/types";

const nl = (n: number) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 }).format(n);

/** Aanbevolen aantal op basis van een rekenregel en het aantal gasten. */
export function computeQty(rule: QtyRule, guests: number): number {
  const g = Math.max(0, guests);
  let qty = Math.ceil(rule.base + rule.perGuest * g - 1e-9);
  if (rule.min !== undefined) qty = Math.max(qty, rule.min);
  if (rule.max !== undefined) qty = Math.min(qty, rule.max);
  if (rule.roundTo && rule.roundTo > 1) qty = Math.ceil(qty / rule.roundTo) * rule.roundTo;
  return Math.max(1, qty);
}

/**
 * Leesbare uitleg van hoe het aantal is berekend, bijvoorbeeld:
 * "1 per 8 gasten: 50 ÷ 8 = 6,3 → 7".
 */
export function explainQty(rule: QtyRule, guests: number, guestLabel = "gasten"): string {
  const g = Math.max(0, guests);
  const result = computeQty(rule, g);
  const parts: string[] = [];
  if (rule.perGuest > 0) {
    const inv = 1 / rule.perGuest;
    const group = rule.perGuest < 1 && Math.abs(inv - Math.round(inv)) < 0.05 ? Math.round(inv) : null;
    const raw = rule.base + rule.perGuest * g;
    if (group) parts.push(`1 per ${group} ${guestLabel}: ${g} ÷ ${group} = ${nl(g / group)}`);
    else if (rule.perGuest === 1) parts.push(`1 per ${guestLabel === "gasten" ? "gast" : guestLabel}: ${g}`);
    else parts.push(`${nl(rule.perGuest)} per ${guestLabel === "gasten" ? "gast" : guestLabel}: ${nl(rule.perGuest)} × ${g} = ${nl(rule.perGuest * g)}`);
    if (rule.base) parts.push(`+ ${rule.base} vast = ${nl(raw)}`);
    if (rule.min !== undefined && Math.ceil(raw - 1e-9) < rule.min) parts.push(`minimaal ${rule.min}`);
    if (rule.max !== undefined && Math.ceil(raw - 1e-9) > rule.max) parts.push(`maximaal ${rule.max}`);
  } else {
    parts.push(`vast aantal: ${rule.base}`);
  }
  if (rule.roundTo && rule.roundTo > 1) parts.push(`afgerond op hele verpakkingen van ${rule.roundTo}`);
  return `${parts.join(" · ")} → ${result}`;
}

/** Hoeveel tenten passen er op de beschikbare ruimte? null als dat niet te bepalen is. */
export function maxFitting(article: Pick<Article, "footprintM2">, areaM2: number | null): number | null {
  if (!article.footprintM2 || !areaM2 || areaM2 <= 0) return null;
  return Math.floor(areaM2 / article.footprintM2);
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
export function matchesCondition(cond: ItemCondition | undefined, ctx: { guests: number; location: LocationKind; date: string | null }): boolean {
  if (!cond) return true;
  if (cond.location && !cond.location.includes(ctx.location)) return false;
  if (cond.minGuests !== undefined && ctx.guests < cond.minGuests) return false;
  if (cond.maxGuests !== undefined && ctx.guests > cond.maxGuests) return false;
  if (cond.winter && !isWinter(ctx.date)) return false;
  if (cond.summer && !isSummer(ctx.date)) return false;
  return true;
}
