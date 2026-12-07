"use client";

import Link from "@/components/SmartLink";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { daysAwayLabel, upcomingOccasions, type UpcomingOccasion } from "@/data/seasons";

const fmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" });

/** "Binnenkort te vieren": rekent in de browser met de datum van vandaag, zodat het blok altijd actueel is. */
export function UpcomingOccasions() {
  const [list, setList] = useState<UpcomingOccasion[] | null>(null);
  useEffect(() => setList(upcomingOccasions(new Date(), 3)), []);

  return (
    <section className="container-page pt-12" aria-labelledby="binnenkort">
      <h2 id="binnenkort" className="text-2xl font-semibold sm:text-3xl">
        Binnenkort te vieren
      </h2>
      <div className="-mx-4 mt-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
        {list === null
          ? [0, 1, 2].map((i) => <div key={i} className="card h-20 w-64 shrink-0 animate-pulse bg-sand-100/60 md:h-36 md:w-auto" />)
          : list.map(({ occasion, date, daysAway }) => (
              <Link key={occasion.id} href={occasion.href} className="card group flex w-64 shrink-0 snap-start items-center gap-4 p-3.5 transition hover:-translate-y-0.5 md:w-auto md:items-start md:p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-2xl md:h-14 md:w-14 md:text-3xl" aria-hidden>
                  {occasion.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-accent">{daysAwayLabel(daysAway)}</span>
                  <span className="mt-0.5 block font-display text-xl font-semibold">{occasion.name}</span>
                  <span className="block text-xs text-ink-muted">{fmt.format(date)}</span>
                  <span className="mt-1 hidden text-sm text-ink-soft md:block">{occasion.text}</span>
                  <span className="mt-2 hidden items-center gap-1 text-sm font-semibold text-accent md:inline-flex">
                    Plan het <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            ))}
      </div>
      <Link href="/feestkalender" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
        Hele feestkalender met tips <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
