"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { daysAwayLabel, upcomingOccasions, type UpcomingOccasion } from "@/data/seasons";

const fmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" });

/** "Binnenkort te vieren": rekent in de browser met de datum van vandaag, zodat het blok altijd actueel is. */
export function UpcomingOccasions() {
  const [list, setList] = useState<UpcomingOccasion[] | null>(null);
  useEffect(() => setList(upcomingOccasions(new Date(), 3)), []);

  return (
    <section className="container-page pt-14" aria-labelledby="binnenkort">
      <p className="eyebrow">Binnenkort te vieren</p>
      <h2 id="binnenkort" className="mt-2 text-3xl font-semibold sm:text-4xl">
        Waar ga jij een feest van maken?
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {list === null
          ? [0, 1, 2].map((i) => <div key={i} className="card h-36 animate-pulse bg-sand-100/60" />)
          : list.map(({ occasion, date, daysAway }) => (
              <Link key={occasion.id} href={occasion.href} className="card group flex gap-4 p-5 transition hover:-translate-y-0.5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent-soft text-3xl" aria-hidden>
                  {occasion.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-accent">{daysAwayLabel(daysAway)}</span>
                  <span className="mt-0.5 block font-display text-xl font-semibold">{occasion.name}</span>
                  <span className="block text-xs text-ink-muted">{fmt.format(date)}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{occasion.text}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                    Plan het <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            ))}
      </div>
      <Link href="/feestkalender" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
        Bekijk de hele feestkalender met tips <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
