import type { Metadata } from "next";
import { ShopGuideIndex } from "@/components/shopguide/ShopGuideView";

export const metadata: Metadata = {
  title: "Feestdagen thuis vieren: oud en nieuw, kerst, Valentijn en nieuwjaarsborrel",
  description: "Oud en nieuw, kerst of Valentijn thuis vieren? Ideeën voor versiering, hapjes, drankjes, outfits en spelletjes, met alles wat je nodig hebt.",
  alternates: { canonical: "/feestdagen-thuis" },
};

export default function FeestdagenThuisPage() {
  return <ShopGuideIndex kind="feestdag" title="Feestdagen thuis vieren" intro="Gezellig thuis vieren met familie of vrienden. Per feestdag zie je wat je nodig hebt, met een knop om het te bekijken bij bol of Amazon." />;
}
