import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import type { PartyType } from "@/lib/types";
import { PartyVisual } from "./Visuals";

/** Feestkaart. Op de telefoon klein (twee naast elkaar), vanaf tablet met tekst en kenmerken. */
export function PartyCard({ party, defer = false }: { party: PartyType; defer?: boolean }) {
  return (
    <Link
      href={`/feesten/${party.slug}`}
      className="card group flex flex-col overflow-hidden"
    >
      {/* Foto met de naam erop: op de telefoon is dat de hele kaart */}
      <div className="relative">
        <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-32 transition duration-500 group-hover:scale-[1.03] sm:h-48" size="sm" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 180px" defer={defer} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1813]/85 via-[#1f1813]/40 to-transparent p-3 pt-10 text-white sm:p-5 sm:pt-14">
          <h2 className="font-display text-base font-semibold leading-tight sm:text-2xl">{party.name}</h2>
        </div>
      </div>
      <div className="hidden flex-1 flex-col gap-2 p-5 sm:flex">
        <p className="text-sm leading-relaxed text-ink-soft">{party.tagline}</p>
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {party.highlights.slice(0, 4).map((h) => (
            <li key={h} className="chip">
              {h}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-accent">
          Bekijk en plan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
