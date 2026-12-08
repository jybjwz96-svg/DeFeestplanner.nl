import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, CalendarDays } from "lucide-react";
import { OCCASIONS, daysAwayLabel, upcomingOccasions } from "@/data/seasons";
import { longDate, todayInNL } from "@/lib/today";

export const metadata: Metadata = {
  title: "Feestkalender: alle feestdagen met tips",
  description: "Wanneer is het Sinterklaas, Kerst, Pasen of Koningsdag? Bekijk alle feestdagen op een rij, met per feest tips, een planning en een checklist.",
  alternates: { canonical: "/feestkalender" },
};

// Elke dag opnieuw, zodat "over 12 dagen" klopt.
export const revalidate = 86400;

export default function FeestkalenderPage() {
  const all = upcomingOccasions(todayInNL(), OCCASIONS.length);
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Feestkalender</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Alle feestdagen op een rij</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Zie welk feest eraan komt en begin op tijd. Tik op een feest voor tips, een handige planning en een complete checklist.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {all.map(({ occasion: o, date, daysAway }) => (
          <li key={o.id}>
            <Link href={`/feestkalender/${o.id}`} className="card group flex h-full gap-4 p-5 transition hover:-translate-y-0.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-100 text-2xl" aria-hidden>
                {o.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold">{o.name}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-muted">
                  <CalendarDays className="h-3.5 w-3.5" /> {longDate(date)}
                </span>
                <span className="mt-1 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-dark">{daysAwayLabel(daysAway)}</span>
                <span className="mt-2 block text-sm text-ink-soft">{o.text}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent group-hover:underline">
                  Tips en planning <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
