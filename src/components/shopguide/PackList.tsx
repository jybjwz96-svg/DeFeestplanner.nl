"use client";

import { useEffect, useState } from "react";
import Link from "@/components/SmartLink";
import { ListChecks } from "lucide-react";
import { ShopButtons } from "@/components/ShopButtons";
import { BolThumb } from "@/components/BolTopPicks";

/**
 * "Alles in één lijst" om af te vinken. De vinkjes blijven bewaard op dit toestel
 * (localStorage, geen account nodig) en er staat een voortgangsbalk boven.
 */
export function PackList({ storageKey, items, checklistHref }: { storageKey: string; items: { name: string; search: string }[]; checklistHref?: string }) {
  const [done, setDone] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setDone((JSON.parse(raw) as string[]).filter((n) => items.some((x) => x.name === n)));
    } catch {
      /* geen opslag: werkt gewoon zonder onthouden */
    }
    setReady(true);
  }, [storageKey, items]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(done));
    } catch {
      /* negeren */
    }
  }, [done, ready, storageKey]);

  const toggle = (name: string) => setDone((d) => (d.includes(name) ? d.filter((x) => x !== name) : [...d, name]));
  const pct = items.length ? Math.round((done.length / items.length) * 100) : 0;

  return (
    <div>
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold">
            {done.length} van {items.length} geregeld
          </span>
          {done.length > 0 && (
            <button type="button" className="text-xs text-ink-muted hover:text-ink" onClick={() => setDone([])}>
              Wis vinkjes
            </button>
          )}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Voortgang">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-ink-muted">Je vinkjes worden op dit toestel bewaard.</p>
      </div>
      <ul className="px-5 py-2">
        {items.map((x, n) => {
          const checked = done.includes(x.name);
          return (
            <li key={x.name} className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-100 py-2 last:border-0">
              <span className="flex min-w-0 items-center gap-2 text-sm">
                <input id={`${storageKey}-${n}`} type="checkbox" checked={checked} onChange={() => toggle(x.name)} className="h-4 w-4 shrink-0 accent-[var(--color-accent)]" />
                <BolThumb query={x.search} />
                <label htmlFor={`${storageKey}-${n}`} className={`leading-tight ${checked ? "text-ink-muted line-through" : ""}`}>
                  {x.name}
                </label>
              </span>
              <ShopButtons query={x.search} />
            </li>
          );
        })}
      </ul>
      {checklistHref && (
        <div className="px-5 pb-4">
          <Link href={checklistHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
            <ListChecks className="h-4 w-4" /> Zet dit in je feestchecklist met aantallen en taken →
          </Link>
        </div>
      )}
    </div>
  );
}
