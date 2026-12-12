import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowLeft } from "lucide-react";
import { PARTY_TYPES } from "@/data/partyTypes";
import { InvitationMaker } from "@/components/invitation/InvitationMaker";
import { getOwnerId } from "@/lib/api";
import { listWishlists } from "@/lib/db/wishlists";
import { isRsvpList } from "@/lib/wishlist";

export const metadata: Metadata = {
  title: "Uitnodiging maken: gratis online uitnodiging voor je feest",
  description: "Maak in een paar klikken een feestelijke uitnodiging met thema, datum en plaats. Download hem of deel hem direct via WhatsApp.",
  alternates: { canonical: "/uitnodiging" },
};

export default async function UitnodigingPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[]; wenslijst?: string | string[]; plan?: string | string[]; terug?: string | string[] }> }) {
  const { feest, wenslijst, plan, terug } = await searchParams;
  const planId = typeof plan === "string" && /^[0-9a-f-]{36}$/i.test(plan) ? plan : "";
  const parties = PARTY_TYPES.map((p) => ({ slug: p.slug, name: p.name, styles: p.styles, imageUrl: p.imageUrl }));
  const wishlistToken = typeof wenslijst === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(wenslijst) ? wenslijst : "";
  const owner = await getOwnerId();
  const rsvpLists = owner ? (await listWishlists(owner).catch(() => [])).filter(isRsvpList).slice(0, 3) : [];
  // Kom je uit een planning of het stappenplan? Dan een duidelijke weg terug.
  const back = planId ? `/planning/${planId}` : typeof terug === "string" && /^\/(feesten\/[a-z0-9-]+|eigen-feest)$/.test(terug) ? terug : "";
  const initial = typeof feest === "string" && parties.some((p) => p.slug === feest) ? feest : "";

  return (
    <div className="container-page pt-5 pb-10 sm:pt-12">
      {back && (
        <Link href={back} className="mb-4 flex items-center gap-2 rounded-2xl bg-sage-soft px-4 py-3 text-sm font-semibold text-sage hover:brightness-95">
          <ArrowLeft className="h-4 w-4" /> Terug naar je planning
        </Link>
      )}
      <p className="eyebrow">Uitnodiging maken</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">Maak je uitnodiging</h1>
      <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft sm:text-lg">
        Kies een ontwerp, tik een tekstidee aan en deel je kaart via WhatsApp. Gratis.
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        Feest al geweest?{" "}
        <Link href="/bedankkaartje" className="text-accent underline">
          Maak een bedankkaartje
        </Link>
        .
      </p>
      {rsvpLists.length > 0 && (
        <p className="mt-2 text-sm text-ink-muted">
          Wie komen er?{" "}
          {rsvpLists.map((l, i) => (
            <span key={l.id}>
              {i > 0 && " · "}
              <Link href={`/wenslijst/${l.id}`} className="text-accent underline">
                {l.title}
              </Link>{" "}
              ({l.itemCount} {l.itemCount === 1 ? "reactie" : "reacties"})
            </span>
          ))}
        </p>
      )}
      <div className="mt-5 sm:mt-8">
        <InvitationMaker parties={parties} initialParty={initial} wishlistToken={wishlistToken} planId={planId} backHref={back} />
      </div>
      {back && (
        <div className="mt-8 flex justify-center">
          <Link href={back} className="btn btn-primary">
            <ArrowLeft className="h-4 w-4" /> Uitnodiging klaar? Terug naar je planning
          </Link>
        </div>
      )}
    </div>
  );
}
