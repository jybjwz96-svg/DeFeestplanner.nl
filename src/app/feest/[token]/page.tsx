import type { Metadata } from "next";
import { CalendarDays, Camera, Clock, Gift, MapPin, PartyPopper } from "lucide-react";
import { getPartyPageByToken } from "@/lib/db/accountExtra";
import { getPlan, getPlanAccess } from "@/lib/db/plans";
import { planLinks } from "@/lib/partyLinks";
import { formatDate } from "@/lib/planner/tasks";
import { googleCalendarUrl, icsFile } from "@/lib/calendar";
import { Countdown } from "@/components/Countdown";
import { PlanYourOwn } from "@/components/PlanYourOwn";

export const metadata: Metadata = { title: "Feestpagina", robots: { index: false, follow: false } };

/** Persoonlijke feestpagina voor gasten (geheime link, niet in Google). */
export default async function FeestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const page = await getPartyPageByToken(token).catch(() => null);
  const detail = page?.published ? await getPlan(page.planId).catch(() => null) : null;
  if (!page || !detail) {
    return (
      <div className="container-page max-w-lg py-16 text-center">
        <h1 className="text-3xl font-semibold">Deze feestpagina is er (nog) niet</h1>
        <p className="mt-2 text-ink-soft">Misschien is de pagina verborgen of verwijderd. Vraag de organisator om de juiste link.</p>
      </div>
    );
  }
  const { plan } = detail;
  const d = page.data;
  const title = d.title || plan.name;
  const access = await getPlanAccess(plan.id);
  const links = access ? await planLinks(plan.id, access.ownerId, plan.date) : { rsvpToken: null, wishToken: null, wallToken: null };
  const event = plan.date ? { title, date: plan.date, time: d.time || undefined, end: d.endTime || undefined } : null;
  const ics = event ? `data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile({ ...event, uid: `pagina-${plan.id}` }))}` : null;
  const program = d.program.filter((p) => p.text);

  return (
    <div className="container-page max-w-2xl pt-6 pb-12">
      <article className="card overflow-hidden">
        {page.coverPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/feestpagina/${page.token}/omslag?v=${encodeURIComponent(page.updatedAt)}`} alt="" className="aspect-[16/9] w-full object-cover" />
        ) : (
          <div className="grid aspect-[16/7] place-items-center bg-gradient-to-br from-accent-soft to-sage-soft">
            <PartyPopper className="h-12 w-12 text-accent" aria-hidden />
          </div>
        )}
        <div className="p-5 sm:p-8">
          {d.intro && <p className="eyebrow">{d.intro}</p>}
          <h1 className="mt-1 text-3xl font-semibold sm:text-5xl">{title}</h1>
          {plan.date && <Countdown date={plan.date} className="mt-4 inline-block" />}
          <ul className="mt-5 space-y-2 text-ink">
            {plan.date && (
              <li className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-accent" /> {formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </li>
            )}
            {d.time && (
              <li className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent" /> {d.time}
                {d.endTime && ` tot ${d.endTime}`} uur
              </li>
            )}
            {d.location && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.location)}`} target="_blank" rel="noopener noreferrer" className="underline">
                  {d.location}
                </a>
              </li>
            )}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            {d.showRsvp && links.rsvpToken && (
              <a href={`/aanmelden/${links.rsvpToken}`} className="btn btn-primary">
                🙋 Ik kom!
              </a>
            )}
            {d.showWishlist && links.wishToken && (
              <a href={`/cadeaulijst/${links.wishToken}`} className="btn btn-secondary">
                <Gift className="h-4 w-4" /> Wenslijst
              </a>
            )}
            {d.showPhotoWall && links.wallToken && (
              <a href={`/fotomuur/${links.wallToken}`} className="btn btn-secondary">
                <Camera className="h-4 w-4" /> Deel je foto&apos;s
              </a>
            )}
            {event && ics && (
              <>
                <a href={ics} download="feest.ics" className="btn btn-ghost">
                  📅 In mijn agenda
                </a>
                <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Google Agenda
                </a>
              </>
            )}
          </div>

          {d.description && <p className="mt-6 whitespace-pre-line leading-relaxed text-ink-soft">{d.description}</p>}

          {program.length > 0 && (
            <section className="mt-6">
              <h2 className="font-sans text-lg font-semibold tracking-normal">Programma</h2>
              <ol className="mt-3 space-y-0 border-l-2 border-accent-soft pl-4">
                {program.map((p, i) => (
                  <li key={i} className="relative pb-3">
                    <span className="absolute -left-[1.4rem] top-1.5 h-3 w-3 rounded-full bg-accent" aria-hidden />
                    {p.time && <span className="mr-2 font-semibold tabular-nums">{p.time}</span>}
                    {p.text}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {d.practical && (
            <section className="mt-6 rounded-2xl bg-sand-100 p-4">
              <h2 className="font-sans text-base font-semibold tracking-normal">Goed om te weten</h2>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{d.practical}</p>
            </section>
          )}
        </div>
      </article>
      <PlanYourOwn source="feestpagina" made="Deze feestpagina is gemaakt met De Feestplanners." />
    </div>
  );
}
