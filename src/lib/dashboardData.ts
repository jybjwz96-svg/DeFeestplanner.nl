import type { PlanDetail } from "@/lib/types";
import { getPartyType, listArticles, listCategories, productLinksByArticle } from "@/lib/db/catalog";

/** Catalogusgegevens die het dashboard nodig heeft bij een planning. */
export async function loadDashboardData(detail: PlanDetail) {
  const [articles, categories, links, party] = await Promise.all([
    listArticles(),
    listCategories(),
    productLinksByArticle(),
    detail.plan.partyType ? getPartyType(detail.plan.partyType) : Promise.resolve(null),
  ]);
  return { articles, categories, links, party };
}
