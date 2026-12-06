import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import type { PartyType } from "@/lib/types";
import { PartyVisual } from "./Visuals";

export function PartyCard({ party, compact = false }: { party: PartyType; compact?: boolean }) {
  return (
    <Link
      href={`/feesten/${party.slug}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >
      <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className={compact ? "h-32" : "h-44"} size={compact ? "sm" : "md"} />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-xl font-semibold">{party.name}</h3>
        <p className="text-sm leading-relaxed text-ink-soft">{party.tagline}</p>
        {!compact && (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {party.highlights.slice(0, 4).map((h) => (
              <li key={h} className="chip">
                {h}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-accent">
          Bekijk en plan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
