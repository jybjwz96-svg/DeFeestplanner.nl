"use client";

import { BolThumb } from "@/components/BolTopPicks";
import { ShopButtons } from "@/components/ShopButtons";
import { AffiliateNotice } from "@/components/ProductLinks";
import { useEffect, useState } from "react";
import { Check, Copy, CupSoda, Minus, Plus, Utensils, Package } from "lucide-react";
import { calculateAmounts, type AmountInput, type FoodKind } from "@/lib/amounts";

const FOODS: { id: FoodKind; label: string }[] = [
  { id: "borrel", label: "Alleen hapjes" },
  { id: "maaltijd", label: "Met maaltijd" },
  { id: "bbq", label: "Barbecue" },
  { id: "taart", label: "Koffie en taart" },
];
const SHARES = [
  { v: 0, label: "Niemand" },
  { v: 0.5, label: "De helft" },
  { v: 0.8, label: "Bijna iedereen" },
];
const ICONS = { Drinken: CupSoda, Eten: Utensils, Spullen: Package };
const KEY = "fp:hoeveel";

function Stepper({ id, label, value, onChange, min = 0, max = 500 }: { id: string; label: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <button type="button" className="btn btn-secondary px-3" onClick={() => onChange(Math.max(min, value - 1))} aria-label={`${label} min 1`}>
          <Minus className="h-4 w-4" />
        </button>
        <input id={id} type="number" inputMode="numeric" min={min} max={max} className="input text-center" value={value} onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))} />
        <button type="button" className="btn btn-secondary px-3" onClick={() => onChange(Math.min(max, value + 1))} aria-label={`${label} plus 1`}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/** Rekenhulp: vul je gasten in en zie meteen hoeveel eten, drinken en spullen je nodig hebt. */
export function AmountCalculator({ initialGuests }: { initialGuests?: number }) {
  const [input, setInput] = useState<AmountInput>({ adults: initialGuests ?? 20, kids: 0, hours: 4, food: "borrel", alcoholShare: 0.5 });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialGuests) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
      if (saved && typeof saved === "object") setInput((i) => ({ ...i, ...saved }));
    } catch {
      // geen opslag
    }
  }, [initialGuests]);
  const set = (p: Partial<AmountInput>) =>
    setInput((i) => {
      const next = { ...i, ...p };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // geen opslag
      }
      return next;
    });

  const lines = calculateAmounts(input);
  const groups = (["Drinken", "Eten", "Spullen"] as const).map((g) => ({ g, items: lines.filter((l) => l.group === g) }));
  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;

  const copy = async () => {
    const text = [`Boodschappen voor ${input.adults + input.kids} gasten:`, ...lines.map((l) => `- ${l.what}: ${l.amount}`)].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // kopiëren niet toegestaan
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr] lg:items-start">
      <form className="card space-y-4 p-5" onSubmit={(e) => e.preventDefault()} aria-label="Je feest">
        <div className="grid grid-cols-2 gap-3">
          <Stepper id="h-volw" label="Volwassenen" value={input.adults} onChange={(n) => set({ adults: n })} />
          <Stepper id="h-kind" label="Kinderen" value={input.kids} onChange={(n) => set({ kids: n })} />
        </div>
        <Stepper id="h-uren" label="Hoeveel uur duurt het?" value={input.hours} onChange={(n) => set({ hours: n })} min={1} max={24} />
        <fieldset>
          <legend className="label">Eten</legend>
          <div className="flex flex-wrap gap-1.5">
            {FOODS.map((f) => (
              <button key={f.id} type="button" aria-pressed={input.food === f.id} className={chip(input.food === f.id)} onClick={() => set({ food: f.id })}>
                {f.label}
              </button>
            ))}
          </div>
        </fieldset>
        {input.adults > 0 && (
          <fieldset>
            <legend className="label">Wie drinkt er alcohol?</legend>
            <div className="flex flex-wrap gap-1.5">
              {SHARES.map((s) => (
                <button key={s.v} type="button" aria-pressed={input.alcoholShare === s.v} className={chip(input.alcoholShare === s.v)} onClick={() => set({ alcoholShare: s.v })}>
                  {s.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </form>

      <section aria-live="polite" className="space-y-4">
        {lines.length === 0 ? (
          <p className="card p-6 text-ink-soft">Vul het aantal gasten in.</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {groups.map(({ g, items }) => {
                const Icon = ICONS[g];
                return (
                  <div key={g} className="card p-4">
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                      <Icon className="h-5 w-5 text-accent" /> {g}
                    </h2>
                    <ul className="mt-2 divide-y divide-sand-200">
                      {items.map((l) => (
                        <li key={l.what} className="py-2">
                          <p className="flex justify-between gap-3 text-sm">
                            <span>{l.what}</span>
                            <span className="text-right font-semibold tabular-nums">{l.amount}</span>
                          </p>
                          {l.hint && <p className="text-xs text-ink-muted">{l.hint}</p>}
                          {l.search && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <BolThumb query={l.search} className="h-8 w-8" />
                              <ShopButtons query={l.search} />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn btn-secondary" onClick={copy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Gekopieerd" : "Kopieer als boodschappenlijst"}
            </button>
            <AffiliateNotice />
            <p className="text-xs text-ink-muted">Dit zijn vuistregels voor een gemiddeld feest. Liever iets te veel drinken dan te weinig: ongeopende flessen kun je bewaren.</p>
          </>
        )}
      </section>
    </div>
  );
}
