import type { Metadata } from "next";
import { listArticles, listCategories, listPartyTypesDetailed, productLinksByArticle } from "@/lib/db/catalog";
import { CustomParty } from "@/components/CustomParty";

export const metadata: Metadata = { title: "Eigen feest maken", description: "Beschrijf je eigen feest en krijg direct een passende checklist en planning." };
export const revalidate = 300;

export default async function EigenFeestPage() {
  const [articles, categories, parties, links] = await Promise.all([listArticles(), listCategories(), listPartyTypesDetailed(), productLinksByArticle()]);
  return <CustomParty articles={articles} categories={categories} parties={parties} links={links} />;
}
