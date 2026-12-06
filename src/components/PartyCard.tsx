import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import type { PartyType } from "@/lib/types";
import { PartyVisual } from "./Visuals";

/** Feestkaart. Op de telefoon klein (twee naast elkaar), vanaf tablet met tekst en kenmerken. */
export function PartyCard({ party }: { party: PartyType }) {
  return (
    <Link
      href={`/feesten/${party.slug}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >
      <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-24 sm:h-44" size="sm" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 180px" />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-5">
        <h2 className="font-display text-base font-semibold leading-tight sm:text-xl">{party.name}</h2>
        <p className="hidden text-sm leading-relaxed text-ink-soft sm:block">{party.tagline}</p>
        <ul className="mt-1 hidden flex-wrap gap-1.5 sm:flex">
          {party.highlights.slice(0, 4).map((h) => (
            <li key={h} className="chip">
              {h}
            </li>
          ))}
        </ul>
        <span className="mt-auto hidden items-center gap-1 pt-3 text-sm font-semibold text-accent sm:inline-flex">
          Bekijk en plan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
