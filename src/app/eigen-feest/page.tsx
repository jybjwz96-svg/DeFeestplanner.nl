import type { Metadata } from "next";
import { listArticles, listCategories, listPartyTypesDetailed } from "@/lib/db/catalog";
import { CustomParty } from "@/components/CustomParty";

export const metadata: Metadata = { title: "Eigen feest maken", description: "Beschrijf je eigen feest en krijg direct een passende planning." };

export default async function EigenFeestPage() {
  const parties = await listPartyTypesDetailed();
  return <CustomParty articles={(await listArticles())} categories={(await listCategories())} parties={parties} />;
}
