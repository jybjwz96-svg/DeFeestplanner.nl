import type { Metadata } from "next";
import { TextHelper } from "@/components/ideas/TextHelper";
import { TEXT_KINDS, type TextKind } from "@/lib/textKinds";

export const metadata: Metadata = {
  title: "Hulp bij teksten: Sinterklaasgedicht, kaartversje of speech",
  description: "Laat de feestassistent een Sinterklaasgedicht, een versje voor op een kaart, een korte speech of een bedankje schrijven. Gratis en zonder account.",
  alternates: { canonical: "/teksten" },
};

export default async function TekstenPage({ searchParams }: { searchParams: Promise<{ soort?: string | string[] }> }) {
  const { soort } = await searchParams;
  const initial = TEXT_KINDS.find((k) => k.id === soort)?.id as TextKind | undefined;
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Teksthulp</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Hulp bij je tekst</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Geen inspiratie voor een Sinterklaasgedicht, een versje op een kaart of een speech? Vertel kort voor wie het is en wij schrijven een tekst die je zelf nog kunt aanpassen.
      </p>
      <div className="mt-8">
        <TextHelper initialKind={initial} />
      </div>
    </div>
  );
}
