import { BookOpen, ChevronDown, Search, ShoppingBasket } from "lucide-react";
import { recipeUrl } from "@/lib/recipes";
import { SNACK_GEAR, isGear } from "@/lib/gear";
import { GearList, KwalitariaButton, ShopButtons, ThumbName } from "@/components/ShopButtons";
import type { Snack } from "@/data/snacks";
import { KWALITARIA_SNACKS, shopById, shopSearchUrl } from "@/lib/shops";

const REL = "noopener noreferrer nofollow sponsored";
export const EFFORT = ["", "Supermakkelijk", "Beetje werk", "Wat meer werk"];

/** Wat je nodig hebt, met zoekknop naar de supermarkt, en een link naar recepten. Voor op /hapjes. */
export function SnackDetails({ s, showHow = true }: { s: Snack; showHow?: boolean }) {
  const ah = shopById("ah");
  return (
    <>
      {showHow && <p className="text-sm leading-relaxed text-ink-soft">{s.how}</p>}
      <h4 className={`${showHow ? "mt-4 " : ""}text-sm font-semibold`}>Wat heb je nodig?</h4>
      <ul className="mt-1 divide-y divide-sand-100 text-sm">
        {s.needs.map((n) => (
          <li key={n.name} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
            {isGear(n.search) ? <ThumbName name={n.name} query={n.search} /> : <span>{n.name}</span>}
            {isGear(n.search) ? (
              <ShopButtons query={n.search} />
            ) : (
              ah && (
                <a href={shopSearchUrl(ah, n.search)} target="_blank" rel={REL} className="-my-1 inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink">
                  <Search className="h-3 w-3" /> {ah.name}
                </a>
              )
            )}
          </li>
        ))}
      </ul>
      <GearList items={SNACK_GEAR[s.id] ?? []} className="mt-3" />
      {KWALITARIA_SNACKS.has(s.id) && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          Geen zin om zelf te frituren? <KwalitariaButton klik={s.name} label="Kant-en-klaar bij Kwalitaria" />
        </p>
      )}
      {s.tip && <p className="mt-4 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {s.tip}</p>}
      <a href={recipeUrl(s.recipe ?? s.name)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-4">
        <BookOpen className="h-4 w-4" /> Recepten bij Allerhande
      </a>
    </>
  );
}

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
      {compact && (
        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-accent">
            <ShoppingBasket className="h-4 w-4" /> Boodschappen en recept
            <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
          </summary>
          <div className="mt-3">
            <SnackDetails s={s} showHow={false} />
          </div>
        </details>
      )}
      {!compact && (
        <>
          <h4 className="mt-4 text-sm font-semibold">Wat heb je nodig?</h4>
          <ul className="mt-1 divide-y divide-sand-100 text-sm">
            {s.needs.map((n) => (
              <li key={n.name} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                <span>{n.name}</span>
                {ah && (
                  <a href={shopSearchUrl(ah, n.search)} target="_blank" rel={REL} className="-my-1 inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink">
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
