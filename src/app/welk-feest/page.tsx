import type { Metadata } from "next";
import { PARTY_TYPES } from "@/data/partyTypes";
import { STYLES, unsplash } from "@/data/styles";
import { PartyFinder } from "@/components/ideas/PartyFinder";

export const metadata: Metadata = {
  title: "Welk feest past bij mij?",
  description: "Twijfel je wat voor feest je wilt geven? Beantwoord drie korte vragen en krijg een feest en stijl die bij je passen.",
  alternates: { canonical: "/welk-feest" },
};

export default function WelkFeestPage() {
  const parties = PARTY_TYPES.map((p) => ({ slug: p.slug, name: p.name, tagline: p.tagline, imageUrl: p.imageUrl ?? null, styles: p.styles }));
  const styleNames = Object.fromEntries(STYLES.map((s) => [s.id, s.name]));
  const styleImages = Object.fromEntries(STYLES.filter((s) => s.photos[0]).map((s) => [s.id, unsplash(s.photos[0].id, 1000, 600)]));
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Keuzehulp</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Welk feest past bij mij?</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">Drie korte vragen, en wij stellen vier feestideeën en een stijl voor die bij je passen.</p>
      <div className="mt-8">
        <PartyFinder parties={parties} styleNames={styleNames} styleImages={styleImages} />
      </div>
    </div>
  );
}
