import type { Article, PartyType, PlanInput, PlanLine, Suggestion } from "@/lib/types";
import { lineFromArticle, lineTotal } from "./generate";
import { euro, matchesCondition } from "./quantity";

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
      if (used.has(j)) continue;
      if (isSame(lines[i], lines[j])) {
        group.push(lines[j]);
        used.add(j);
      }
    }
    if (group.length > 1) groups.push(group);
  }
  return groups;
}

function isSame(a: Pick<PlanLine, "articleSlug" | "name">, b: Pick<PlanLine, "articleSlug" | "name">): boolean {
  if (a.articleSlug && b.articleSlug) return a.articleSlug === b.articleSlug;
  const na = normalizeName(a.name);
  const nb = normalizeName(b.name);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const stem = (s: string) => s.replace(/(en|s)$/g, "");
  return stem(na) === stem(nb);
}

/** Suggesties voor ontbrekende artikelen in een opgeslagen planning. */
export function missingSuggestions(
  plan: Pick<PlanInput, "guests" | "location" | "date" | "sourcing">,
  lines: Pick<PlanLine, "articleSlug" | "name">[],
  partyType: PartyType | null,
  articles: Article[],
): Suggestion[] {
  const present = new Set(lines.map((l) => l.articleSlug).filter(Boolean));
  const presentNames = new Set(lines.map((l) => normalizeName(l.name)));
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const out: Suggestion[] = [];
  const consider = (slug: string, why: string) => {
    const a = bySlug.get(slug);
    if (!a || present.has(slug) || presentNames.has(normalizeName(a.name))) return;
    if (out.some((s) => s.articleSlug === slug)) return;
    const est = lineTotal(lineFromArticle(a, plan, "aanbevolen"));
    out.push({ kind: "ontbreekt", message: `${a.name} ${why}${est > 0 ? ` (ca. ${euro(est)})` : ""}.`, articleSlug: slug });
  };

  const ctx = { guests: plan.guests, location: plan.location, date: plan.date };
  for (const item of partyType?.items ?? []) {
    if (item.priority === "essentieel" && matchesCondition(item.when, ctx)) consider(item.article, "hoort essentieel bij dit feest");
  }
  for (const slug of ALWAYS) consider(slug, "vergeet je snel");
  if (plan.location !== "binnen") {
    consider("verlengsnoer", "is nodig voor licht en muziek buiten");
    if (!present.has("partytent-3x6") && !present.has("partytent-6x12")) consider(plan.guests > 40 ? "partytent-6x12" : "partytent-3x6", "geeft een plan B bij regen");
  }
  if (present.has("barbecue") || present.has("vuurkorf") || present.has("terrasverwarmer")) consider("brandblusser", "is verstandig bij vuur of gas");
  if (plan.guests >= 50 && plan.location === "buiten") consider("dixi", "is aan te raden vanaf ca. 50 gasten buiten");
  return out;
}

/** Boodschappenlijst: alles wat nog niet is afgevinkt, gegroepeerd op kopen en huren. */
export function shoppingList<T extends PlanLine & { checked: boolean }>(items: T[]) {
  const open = items.filter((i) => !i.checked && i.qty > 0);
  const group = (acq: PlanLine["acquisition"][]) => {
    const map = new Map<string, T[]>();
    for (const i of open.filter((x) => acq.includes(x.acquisition))) {
      map.set(i.category, [...(map.get(i.category) ?? []), i]);
    }
    return [...map.entries()].map(([category, items]) => ({ category, items }));
  };
  return { kopen: group(["kopen"]), huren: group(["huren"]), regelen: group(["zelf", "regelen"]) };
}
