import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { CalendarPlus, Sparkles } from "lucide-react";
import { googleCalendarUrl } from "@/lib/calendar";
import { abs } from "@/lib/site";
import { getWishlistByToken } from "@/lib/db/wishlists";
import { RSVP_PATH, isRsvpList, rsvpPublicView } from "@/lib/wishlist";
import { formatTimeNl } from "@/lib/invitation";
import { formatDateNl } from "@/lib/invitation";
import { Countdown } from "@/components/Countdown";
import { RsvpGuest } from "@/components/rsvp/RsvpGuest";

export const metadata: Metadata = { title: "Laat weten of je komt", robots: { index: false } };

/** Deellink voor gasten: aanmelden of afmelden voor het feest. */
export default async function AanmeldenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const detail = await getWishlistByToken(token);
  if (!detail || !isRsvpList(detail.list)) notFound();
  const view = rsvpPublicView(detail);

  return (
    <div className="container-page max-w-2xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Je bent uitgenodigd</p>
      <h1 className="mt-2 text-4xl font-semibold">{view.title}</h1>
      {view.date && (
        <p className="mt-2 text-lg text-ink-soft first-letter:uppercase">
          {formatDateNl(view.date)}
          {view.time && `, ${formatTimeNl(view.time, view.end)}`}
        </p>
      )}
      {view.date && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Countdown date={view.date} className="inline-block" />
          <div className="flex flex-col gap-1.5">
            <a href={`/api/aanmelden/${token}/agenda`} className="btn btn-secondary btn-sm">
              <CalendarPlus className="h-4 w-4" /> Zet in je agenda
            </a>
            <a
              href={googleCalendarUrl({ title: view.title, date: view.date, time: view.time, end: view.end, url: abs(RSVP_PATH(token)) })}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center text-xs text-ink-muted underline"
            >
              of in Google Agenda
            </a>
          </div>
        </div>
      )}
      <div className="mt-6">
        <RsvpGuest token={token} initial={view} />
      </div>
      <div className="mt-10 rounded-3xl bg-sand-50 p-6 text-center">
        <p className="text-sm text-ink-soft">Deze uitnodiging is gemaakt met De Feestplanners.</p>
        <p className="mt-1 text-sm text-ink-soft">Zelf ook iets te vieren? Plan het gratis, met checklist en boodschappenlijst.</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link href="/feesten?utm_source=aanmelden&utm_medium=delen" className="btn btn-primary">
            <Sparkles className="h-4 w-4" /> Plan zelf je feest
          </Link>
          <Link href="/uitnodiging?utm_source=aanmelden&utm_medium=delen" className="btn btn-secondary">
            Maak een uitnodiging
          </Link>
        </div>
      </div>
    </div>
  );
}
