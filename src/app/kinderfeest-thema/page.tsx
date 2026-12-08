import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { ThemeFinder } from "@/components/kids/ThemeFinder";
import { finderGroups, finderThemes } from "@/data/kidsFinder";

export const metadata: Metadata = {
  title: "Kinderfeest-thema's: Minecraft, K-pop, dino, Frozen en meer",
  description: "Kies uit 49 thema's voor een kinderfeestje, van dino en eenhoorn tot Minecraft, Pokémon en K-pop. Filter op leeftijd en zie meteen wat je nodig hebt.",
  alternates: { canonical: "/kinderfeest-thema" },
};

export default function KinderfeestThemaPage() {
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([["Kinderfeest-thema's", "/kinderfeest-thema"]])} />
      <p className="eyebrow">Kinderfeest-thema&apos;s</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Kinderfeest-thema&apos;s</h1>
      <p className="mt-3 mb-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Een thema maakt een kinderfeestje makkelijker: versiering, spelletjes en traktaties sluiten op elkaar aan. Kies er een en je ziet wat je nodig hebt. Meer ideeën per leeftijd en voor verkleden vind je bij{" "}
        <Link href="/kinderfeestjes" className="font-semibold text-accent hover:underline">
          Kinderfeestjes
        </Link>
        .
      </p>
      <ThemeFinder themes={finderThemes()} groups={finderGroups()} />
    </div>
  );
}
