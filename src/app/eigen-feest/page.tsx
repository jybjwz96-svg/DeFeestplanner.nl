import type { Metadata } from "next";
import { getPartyType, listArticles, listCategories, listPartyTypes } from "@/lib/db/catalog";
import { CustomParty } from "@/components/CustomParty";

export const metadata: Metadata = { title: "Eigen feest maken", description: "Beschrijf je eigen feest en krijg direct een passende planning." };

export default function EigenFeestPage() {
  const parties = listPartyTypes().map((p) => getPartyType(p.slug)!);
  return <CustomParty articles={listArticles()} categories={listCategories()} parties={parties} />;
}
