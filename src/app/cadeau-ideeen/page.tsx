import type { Metadata } from "next";
import { ShopGuideIndex } from "@/components/shopguide/ShopGuideView";

export const metadata: Metadata = {
  title: "Cadeau-ideeën voor elk feest: 30, 40, Abraham, kraamcadeau en meer",
  description: "Op zoek naar een cadeau? Ideeën voor een 18e, 30e, 40e of 50e verjaardag, een kraamcadeau, pensioen, housewarming of kinderfeestje.",
  alternates: { canonical: "/cadeau-ideeen" },
};

export default function CadeauIdeeenPage() {
  return <ShopGuideIndex kind="cadeau" title="Cadeau-ideeën" intro="Geen inspiratie voor een cadeau? Kies de gelegenheid en je ziet meteen ideeën, met een knop om ze te bekijken bij bol of Amazon." />;
}
