import { Search } from "lucide-react";
import type { Snack } from "@/data/snacks";
import { shopById, shopSearchUrl } from "@/lib/shops";

const REL = "noopener noreferrer nofollow sponsored";
const EFFORT = ["", "Supermakkelijk", "Beetje werk", "Wat meer werk"];

export function SnackCard({ s, compact = false }: { s: Snack; compact?: boolean }) {
  const ah = shopById("ah");
  return (
    <article id={s.id} className="card scroll-mt-24 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-100 text-2xl" aria-hidden>
          {s.emoji}
        </span>
        <div>
          <h3 className="text-xl font-semibold">{s.name}</h3>
          <p className="text-xs text-ink-muted">
            {EFFORT[s.effort]}
            {s.perPerson && ` · ${s.perPerson} per persoon`}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{s.how}</p>
      {!compact && (
        <>
          <h4 className="mt-4 text-sm font-semibold">Wat heb je nodig?</h4>
          <ul className="mt-1 divide-y divide-sand-100 text-sm">
            {s.needs.map((n) => (
              <li key={n.name} className="flex items-center justify-between gap-2 py-1.5">
                <span>{n.name}</span>
                {ah && (
                  <a href={shopSearchUrl(ah, n.search)} target="_blank" rel={REL} className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink">
                    <Search className="h-3 w-3" /> {ah.name}
                  </a>
                )}
              </li>
            ))}
          </ul>
          {s.tip && <p className="mt-4 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {s.tip}</p>}
        </>
      )}
    </article>
  );
}
