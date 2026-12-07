import type { Article, PartyType, PlanInput, PlanLine, Suggestion } from "@/lib/types";
import { matchesCondition } from "./quantity";

/** Artikelen die bij vrijwel elk feest horen; we waarschuwen als ze ontbreken. */
const ALWAYS: string[] = ["vuilniszakken", "servetten", "frisdrank", "ehbo"];

export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Herken dubbele artikelen: zelfde catalogusartikel of (vrijwel) dezelfde naam. */
export function findDuplicates<T extends Pick<PlanLine, "articleSlug" | "name">>(lines: T[]): T[][] {
  const groups: T[][] = [];
  const used = new Set<number>();
  for (let i = 0; i < lines.length; i++) {
    if (used.has(i)) continue;
    const group = [lines[i]];
    for (let j = i + 1; j < lines.length; j++) {
      if (!used.has(j) && isSame(lines[i], lines[j])) {
        group.push(lines[j]);
        used.add(j);
      }
    }
    if (group.length > 1) groups.push(group);
  }
  return groups;
}

export function isSame(a: Pick<PlanLine, "articleSlug" | "name">, b: Pick<PlanLine, "articleSlug" | "name">): boolean {
  if (a.articleSlug && b.articleSlug) return a.articleSlug === b.articleSlug;
  const na = normalizeName(a.name);
  const nb = normalizeName(b.name);
  if (!na || !nb) return false;
  const stem = (s: string) => s.replace(/(en|s)$/g, "");
  return na === nb || stem(na) === stem(nb);
}

/** Suggesties voor ontbrekende artikelen (alleen artikelen die nodig zijn tellen mee). */
export function missingSuggestions(
  plan: Pick<PlanInput, "guests" | "location" | "date">,
  lines: Pick<PlanLine, "articleSlug" | "name" | "status">[],
  partyType: PartyType | null,
  articles: Article[],
): Suggestion[] {
  const all = new Set(lines.map((l) => l.articleSlug).filter(Boolean));
  const needed = new Set(lines.filter((l) => l.status !== "niet_nodig").map((l) => l.articleSlug).filter(Boolean));
  const names = new Set(lines.map((l) => normalizeName(l.name)));
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const out: Suggestion[] = [];
  const consider = (slug: string, why: string) => {
    const a = bySlug.get(slug);
    // Bewust uitgezet door de gebruiker? Dan niet opnieuw voorstellen.
    if (!a || all.has(slug) || names.has(normalizeName(a.name)) || out.some((s) => s.articleSlug === slug)) return;
    out.push({ kind: "ontbreekt", message: `${a.name} ${why}.`, articleSlug: slug });
  };
  const ctx = { guests: plan.guests, location: plan.location, date: plan.date };
  for (const item of partyType?.items ?? []) {
    if (item.priority === "essentieel" && matchesCondition(item.when, ctx)) consider(item.article, "hoort essentieel bij dit feest");
  }
  for (const slug of ALWAYS) consider(slug, "vergeet je snel");
  if (plan.location !== "binnen") {
    consider("verlengsnoer", "is nodig voor licht en muziek buiten");
    if (!all.has("partytent-3x6") && !all.has("partytent-6x12")) consider(plan.guests > 40 ? "partytent-6x12" : "partytent-3x6", "geeft een plan B bij regen");
  }
  if (needed.has("barbecue") || needed.has("vuurkorf") || needed.has("terrasverwarmer")) consider("brandblusser", "is verstandig bij vuur of gas");
  if (plan.guests >= 50 && plan.location === "buiten") consider("dixi", "is aan te raden vanaf ca. 50 gasten buiten");
  return out;
}

/** Tellingen voor de voortgang. "Heb ik al" telt als geregeld. */
export function planStats(lines: Pick<PlanLine, "status" | "done">[]) {
  const needed = lines.filter((l) => l.status !== "niet_nodig");
  const settled = needed.filter((l) => l.done || l.status === "in_bezit");
  const open = needed.filter((l) => !l.done && l.status !== "in_bezit");
  return {
    total: lines.length,
    needed: needed.length,
    settled: settled.length,
    open: open.length,
    toBuy: open.filter((l) => l.status === "kopen").length,
    ordered: open.filter((l) => l.status === "besteld").length,
    toRent: open.filter((l) => l.status === "huren").length,
    toArrange: open.filter((l) => l.status === "regelen").length,
    owned: needed.filter((l) => l.status === "in_bezit").length,
    notNeeded: lines.length - needed.length,
    percent: needed.length ? Math.round((settled.length / needed.length) * 100) : 0,
  };
}

/** Boodschappenlijst: wat nog gekocht, gehuurd of geregeld moet worden, per categorie. */
export function shoppingList<T extends PlanLine>(items: T[]) {
  const open = items.filter((i) => !i.done && i.qty > 0 && i.status !== "niet_nodig" && i.status !== "in_bezit");
  const group = (status: PlanLine["status"]) => {
    const map = new Map<string, T[]>();
    for (const i of open.filter((x) => x.status === status)) map.set(i.category, [...(map.get(i.category) ?? []), i]);
    return [...map.entries()].map(([category, items]) => ({ category, items }));
  };
  return { kopen: group("kopen"), besteld: group("besteld"), huren: group("huren"), regelen: group("regelen") };
}

/** Categorieën die je gewoon in de supermarkt haalt (voor eigen artikelen zonder catalogus). */
export const SUPERMARKET_CATEGORIES = ["catering", "dranken"];

/** Catalogusartikelen die je in de supermarkt haalt (eten, drinken en wegwerpspullen). */
export const SUPERMARKET_ARTICLES = new Set([
  "bbq-vlees", "bbq-vega", "houtskool", "salades-brood", "hapjes", "bittergarnituur", "zelf-koken", "gebak", "snoep", "traktaties",
  "kerstdiner", "oliebollen", "soep", "ijs", "frisdrank", "bier", "wijn", "bubbels", "mocktails", "warme-dranken", "gluhwein",
  "pepernoten", "chocoladeletters", "paaseieren", "paasbrunch", "servetten", "keukenrol", "vuilniszakken", "borden-bio", "bestek-bio", "waxinelichtjes",
]);

export const isSupermarket = (l: Pick<PlanLine, "articleSlug" | "category">) =>
  l.articleSlug ? SUPERMARKET_ARTICLES.has(l.articleSlug) : SUPERMARKET_CATEGORIES.includes(l.category);

/**
 * Boodschappenlijst in vier delen: supermarkt, winkel of online, huren en nog regelen.
 * Eten en drinken dat nog "geregeld" moet worden, haal je meestal gewoon in de supermarkt; dat staat daarom ook bij de supermarkt.
 * Bouwt voort op shoppingList, zodat de oude indeling (kopen/huren/regelen) gewoon blijft werken.
 */
export function smartShoppingList<T extends PlanLine>(items: T[]) {
  const l = shoppingList(items);
  const pick = (groups: { category: string; items: T[] }[], keep: (i: T) => boolean) =>
    groups.map((g) => ({ category: g.category, items: g.items.filter(keep) })).filter((g) => g.items.length);
  const supermarkt = new Map<string, T[]>();
  for (const g of [...l.kopen, ...l.regelen]) for (const i of g.items) if (isSupermarket(i)) supermarkt.set(g.category, [...(supermarkt.get(g.category) ?? []), i]);
  return {
    supermarkt: [...supermarkt.entries()].map(([category, items]) => ({ category, items })),
    winkel: pick(l.kopen, (i) => !isSupermarket(i)),
    besteld: l.besteld,
    huren: l.huren,
    regelen: pick(l.regelen, (i) => !isSupermarket(i)),
  };
}

/** Platte tekst om te delen via WhatsApp of te kopiëren. */
export function shoppingText<T extends PlanLine>(items: T[], opts: { title: string; unit: (line: T) => string }): string {
  const s = smartShoppingList(items);
  const parts: [string, { items: T[] }[]][] = [
    ["🛒 Supermarkt", s.supermarkt],
    ["🛍️ Winkel of online", s.winkel],
    ["📦 Besteld, nog onderweg", s.besteld],
    ["🚚 Huren of reserveren", s.huren],
    ["📝 Nog regelen", s.regelen],
  ];
  const out = [opts.title];
  for (const [head, groups] of parts) {
    const lines = groups.flatMap((g) => g.items);
    if (!lines.length) continue;
    out.push("", head);
    for (const i of lines) out.push(`☐ ${i.qty} ${opts.unit(i)} ${i.name}`);
  }
  if (out.length === 1) out.push("", "Alles is geregeld! 🎉");
  return out.join("\n");
}
