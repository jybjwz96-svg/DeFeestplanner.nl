import { Clock, Home, Trees, Users } from "lucide-react";
import type { Game } from "@/data/games";
import { GAME_GEAR } from "@/lib/gear";
import { GearList } from "@/components/ShopButtons";

const PLACE = { binnen: { label: "Binnen", icon: Home }, buiten: { label: "Buiten", icon: Trees }, allebei: { label: "Binnen of buiten", icon: Home } } as const;

export function GameCard({ g, compact = false }: { g: Game; compact?: boolean }) {
  const Place = PLACE[g.place].icon;
  return (
    <article id={g.id} className="card scroll-mt-24 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-100 text-2xl" aria-hidden>
          {g.emoji}
        </span>
        <div className="min-w-0">
          <h3 className="text-xl font-semibold">{g.name}</h3>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {g.players}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {g.duration}
            </span>
            <span className="flex items-center gap-1">
              {g.place === "buiten" ? <Trees className="h-3.5 w-3.5" /> : <Place className="h-3.5 w-3.5" />} {PLACE[g.place].label}
            </span>
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{g.how}</p>
      {!compact && (
        <>
          <h4 className="mt-4 text-sm font-semibold">Wat heb je nodig?</h4>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-ink-soft">
            {g.needs.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <GearList items={GAME_GEAR[g.id] ?? []} title="Kopen" className="mt-3" />
        </>
      )}
      {g.tip && !compact && <p className="mt-4 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {g.tip}</p>}
    </article>
  );
}
