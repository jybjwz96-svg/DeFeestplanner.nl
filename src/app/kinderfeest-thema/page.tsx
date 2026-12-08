import type { Metadata } from "next";
import { ShopGuideIndex } from "@/components/shopguide/ShopGuideView";

export const metadata: Metadata = {
  title: "Kinderfeest-thema's: dino, piraten, Frozen, Cars en meer",
  description: "Thema's voor een kinderfeestje met versiering, spelletjes en uitdeelcadeautjes: dino, eenhoorn, piraten, prinsessen, superhelden, ruimte en voetbal, en Disney-thema's zoals Frozen, Cars, Toy Story, Mickey en Minnie, Stitch en Spider-Man.",
  alternates: { canonical: "/kinderfeest-thema" },
};

export default function KinderfeestThemaPage() {
  return <ShopGuideIndex kind="thema" title="Kinderfeest-thema's" intro="Een thema maakt een kinderfeestje makkelijker: versiering, spelletjes en traktaties sluiten op elkaar aan. Kies er een en je ziet wat je nodig hebt." />;
}
