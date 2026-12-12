import type { Metadata } from "next";
import { Camera, Gift } from "lucide-react";
import { getPartyPageByToken } from "@/lib/db/accountExtra";
import { getPlan, getPlanAccess } from "@/lib/db/plans";
import { planLinks } from "@/lib/partyLinks";
import { formatDate } from "@/lib/planner/tasks";
import { googleCalendarUrl, icsFile } from "@/lib/calendar";
import { pageTheme } from "@/lib/partyPageTheme";
import { abs } from "@/lib/site";
import { PartyCard } from "@/components/partypage/PartyCard";
import { PageCountdown, ShareThisPage } from "@/components/partypage/PageExtras";
import { PlanYourOwn } from "@/components/PlanYourOwn";

async function load(token: string) {
  const page = await getPartyPageByToken(token).catch(() => null);
  const detail = page?.published ? await getPlan(page.planId).catch(() => null) : null;
  return page && detail ? { page, plan: detail.plan } : null;
}

/** Mooie voorvertoning in WhatsApp: titel, datum en (als die er is) de omslagfoto. */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const found = await load(token);
  if (!found) return { title: "Feestpagina", robots: { index: false, follow: false } };
  const { page, plan } = found;
  const title = page.data.title.trim() || plan.name;
  const when = [plan.date && formatDate(plan.date, { weekday: "long", day: "numeric", month: "long" }), page.data.time && `${page.data.time} uur`].filter(Boolean).join(", ");
  const description = [page.data.intro.trim(), when, page.data.location.trim()].filter(Boolean).join(" · ") || "Alle info over het feest op één plek.";
  const image = page.coverPath ? abs(`/api/feestpagina/${page.token}/omslag?v=${encodeURIComponent(page.updatedAt)}`) : undefined;
  return {
    title: `${page.data.emoji ? `${page.data.emoji} ` : ""}${title}`,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: `${page.data.emoji ? `${page.data.emoji} ` : ""}${title}`, description, ...(image ? { images: [{ url: image }] } : {}) },
  };
}

/** Persoonlijke feestpagina voor gasten (geheime link, niet in Google): een visitekaartje van het feest. */
export default async function FeestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await load(token);
  if (!found) {
    return (
      <div className="container-page max-w-lg py-16 text-center">
        <h1 className="text-3xl font-semibold">Deze feestpagina is er (nog) niet</h1>
        <p className="mt-2 text-ink-soft">Misschien is de pagina verborgen of verwijderd. Vraag de organisator om de juiste link.</p>
      </div>
    );
  }
  const { page, plan } = found;
  const d = page.data;
  const t = pageTheme(d.theme);
  const title = d.title.trim() || plan.name;
  const access = await getPlanAccess(plan.id);
  const links = access ? await planLinks(plan.id, access.ownerId, plan.date) : { rsvpToken: null, wishToken: null, wallToken: null };
  const event = plan.date ? { title, date: plan.date, time: d.time || undefined, end: d.endTime || undefined } : null;
  const ics = event ? `data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile({ ...event, uid: `pagina-${plan.id}` }))}` : null;
  const coverUrl = page.coverPath ? `/api/feestpagina/${page.token}/omslag?v=${encodeURIComponent(page.updatedAt)}` : null;
  const rsvp = d.showRsvp && links.rsvpToken;

  const actions = (
    <div className="space-y-2">
      {rsvp && (
        <a href={`/aanmelden/${links.rsvpToken}`} className="btn w-full py-3.5 text-base text-white shadow-md hover:brightness-110" style={{ background: t.accent, color: t.ink === "#FFFFFF" ? "#22264A" : "#fff" }}>
          🙋 Ik kom!
        </a>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {d.showWishlist && links.wishToken && (
          <a href={`/cadeaulijst/${links.wishToken}`} className="btn btn-secondary btn-sm">
            <Gift className="h-4 w-4" /> Wenslijst
          </a>
        )}
        {d.showPhotoWall && links.wallToken && (
          <a href={`/fotomuur/${links.wallToken}`} className="btn btn-secondary btn-sm">
            <Camera className="h-4 w-4" /> Deel je foto&apos;s
          </a>
        )}
        {event && ics && (
          <>
            <a href={ics} download="feest.ics" className="btn btn-secondary btn-sm">
              📅 In mijn agenda
            </a>
            <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              Google Agenda
            </a>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-[80vh] pb-12 pt-4 sm:pt-8" style={{ background: `linear-gradient(180deg, ${t.soft}, transparent 60%)` }}>
      <div className="container-page max-w-2xl">
        <PartyCard
          data={d}
          fallbackTitle={plan.name}
          date={plan.date}
          coverUrl={coverUrl}
          actions={actions}
          countdown={plan.date ? <PageCountdown date={plan.date} accent={t.text} onDark={!!coverUrl || t.ink === "#FFFFFF"} /> : null}
        />
        <div className="mt-3 flex justify-center">
          <ShareThisPage title={title} accent={t.text} />
        </div>
        <PlanYourOwn source="feestpagina" made="Deze feestpagina is gemaakt met De Feestplanners." />
      </div>
    </div>
  );
}
