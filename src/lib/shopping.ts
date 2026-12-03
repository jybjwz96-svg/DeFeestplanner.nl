import type { Article, PartyType, Priority } from "@/lib/types";

/** Categorieën die je echt in een webshop koopt (geen catering, huur of diensten). */
const SHOP_CATEGORIES = ["decoratie", "verlichting", "entertainment", "spelletjes", "servies", "geluid", "verwarming"];
const PRIO: Record<Priority, number> = { essentieel: 0, aanbevolen: 1, optioneel: 2 };

/** Artikelen die bij een feest passen en online te koop zijn, de belangrijkste eerst. */
export function shopArticlesFor(party: Pick<PartyType, "items">, articles: Article[], max = 15): { article: Article; priority: Priority }[] {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const seen = new Set<string>();
  return party.items
    .map((i) => ({ article: bySlug.get(i.article), priority: i.priority }))
    .filter((x): x is { article: Article; priority: Priority } => {
      if (!x.article || x.article.slug === "playlist" || !x.article.canBuy || !SHOP_CATEGORIES.includes(x.article.category) || seen.has(x.article.slug)) return false;
      seen.add(x.article.slug);
      return true;
    })
    .sort((a, b) => PRIO[a.priority] - PRIO[b.priority])
    .slice(0, max);
}
