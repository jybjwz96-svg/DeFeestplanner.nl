import type { Metadata } from "next";
import { PARTY_TYPES } from "@/data/partyTypes";
import { InvitationMaker } from "@/components/invitation/InvitationMaker";

export const metadata: Metadata = {
  title: "Uitnodiging maken",
  description: "Maak in een paar klikken een feestelijke uitnodiging met thema, datum en plaats. Download hem of deel hem direct via WhatsApp.",
};

export default async function UitnodigingPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const parties = PARTY_TYPES.map((p) => ({ slug: p.slug, name: p.name, styles: p.styles }));
  const initial = typeof feest === "string" && parties.some((p) => p.slug === feest) ? feest : "";

  return (
    <div className="container-page pt-8 pb-10 sm:pt-12">
      <p className="eyebrow">Uitnodiging maken</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Maak je uitnodiging</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Kies een thema, vul datum en plaats in en download je kaart. Je kunt hem ook direct delen via WhatsApp of de deelknop van je telefoon.
      </p>
      <div className="mt-8">
        <InvitationMaker parties={parties} initialParty={initial} />
      </div>
    </div>
  );
}
