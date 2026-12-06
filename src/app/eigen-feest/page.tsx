import type { Metadata } from "next";
import { listArticles, listCategories, listPartyTypesDetailed, productLinksByArticle } from "@/lib/db/catalog";
import { CustomParty } from "@/components/CustomParty";

export const metadata: Metadata = { title: "Eigen feest samenstellen met de feestassistent", description: "Beschrijf je eigen feest in een paar woorden en krijg direct een passende checklist, takenlijst en planning. Gratis en zonder account.", alternates: { canonical: "/eigen-feest" } };
export const revalidate = 300;

export default async function EigenFeestPage({ searchParams }: { searchParams: Promise<{ idee?: string | string[]; stijl?: string | string[] }> }) {
  const { idee, stijl } = await searchParams;
  const idea = typeof idee === "string" ? idee.slice(0, 500) : undefined;
  const ideaStyle = typeof stijl === "string" ? stijl.slice(0, 60) : undefined;
  const [articles, categories, parties, links] = await Promise.all([listArticles(), listCategories(), listPartyTypesDetailed(), productLinksByArticle()]);
  return <CustomParty articles={articles} categories={categories} parties={parties} links={links} idea={idea} ideaStyle={ideaStyle} />;
}
