import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "@/components/SmartLink";
import { ArrowLeft } from "lucide-react";
import { getOwnerId, isOwner } from "@/lib/api";
import { getAccountId } from "@/lib/auth";
import { getPlan } from "@/lib/db/plans";
import { EMPTY_PAGE, getPartyPage } from "@/lib/db/accountExtra";
import { originFrom, planLinks } from "@/lib/partyLinks";
import { SITE_URL } from "@/lib/site";
import { PartyPageEditor } from "@/components/account/PartyPageEditor";

export const metadata: Metadata = { title: "Feestpagina maken", robots: { index: false } };

export default async function FeestpaginaEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (!(await getAccountId())) redirect(`/inloggen?terug=/planning/${id}/feestpagina`);
  const detail = await getPlan(id);
  if (!detail) notFound();
  if (!(await isOwner(id))) redirect(`/planning/${id}`);
  const page = await getPartyPage(id).catch(() => null);
  const owner = (await getOwnerId())!;
  const links = await planLinks(id, owner, detail.plan.date);
  const origin = originFrom(await headers(), SITE_URL);
  const pageUrl = page ? `${origin}/feest/${page.token}` : null;
  return (
    <div className="container-page max-w-5xl pt-8 pb-12">
      <Link href={`/planning/${id}`} className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Terug naar {detail.plan.name}
      </Link>
      <h1 className="mt-3 text-3xl font-semibold">🌐 Feestpagina</h1>
      <p className="mt-1 max-w-2xl text-ink-soft">Een mooie pagina met alles over je feest, om te delen in de groepsapp. Kies een stijl, vul de basis in en klaar.</p>
      <div className="mt-5">
        <PartyPageEditor
          planId={id}
          planName={detail.plan.name}
          initial={page?.data ?? EMPTY_PAGE}
          published={page?.published ?? true}
          pageUrl={pageUrl}
          coverUrl={page?.coverPath ? `/api/feestpagina/${page.token}/omslag?v=${encodeURIComponent(page.updatedAt)}` : null}
          has={{ rsvp: !!links.rsvpToken, wishlist: !!links.wishToken, wall: !!links.wallToken }}
          date={detail.plan.date}
        />
      </div>
    </div>
  );
}
