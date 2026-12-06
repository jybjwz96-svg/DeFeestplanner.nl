import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { PARTY_TYPES } from "@/data/partyTypes";
import { InvitationMaker } from "@/components/invitation/InvitationMaker";

export const metadata: Metadata = {
  title: "Bedankkaartje maken en delen via WhatsApp",
  description: "Maak na je feest in een paar klikken een bedankkaartje met je eigen tekst. Download hem of deel hem direct via WhatsApp.",
  alternates: { canonical: "/bedankkaartje" },
};

export default async function BedankkaartjePage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const parties = PARTY_TYPES.map((p) => ({ slug: p.slug, name: p.name, styles: p.styles, imageUrl: p.imageUrl }));
  const initial = typeof feest === "string" && parties.some((p) => p.slug === feest) ? feest : "";

  return (
    <div className="container-page pt-8 pb-10 sm:pt-12">
      <p className="eyebrow">Na het feest</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Maak een bedankkaartje</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Bedank je gasten voor hun komst en cadeaus. Kies een ontwerp, pas de tekst aan en deel het kaartje via WhatsApp of download het.{" "}
        <Link href="/teksten?soort=bedankje" className="text-accent underline">
          Hulp nodig bij de tekst?
        </Link>
      </p>
      <div className="mt-8">
        <InvitationMaker parties={parties} initialParty={initial} kind="bedankt" />
      </div>
    </div>
  );
}
