"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { setBudgetActive } from "@/lib/budgetSignal";

/**
 * Budgetteller: je vult zelf je budget en je uitgaven in, de teller rekent uit wat er over is.
 * De site noemt zelf nooit prijzen; dit zijn alleen bedragen die je zelf invoert.
 * Alles blijft in deze browser (localStorage), per feest. Bij een opgeslagen planning (remote) bewaren we het
 * ook bij de planning, zodat het op elk apparaat klopt en helpers kunnen meekijken. Lukt dat niet (database nog
 * niet bijgewerkt), dan werkt alles gewoon in de browser zoals voorheen.
 */
export interface BudgetRemote {
  url: string;
  headers?: Record<string, string>;
}
interface Entry {
  id: string;
  what: string;
  amount: number;
}
interface BudgetState {
  budget: number | null;
  entries: Entry[];
}

const EMPTY: BudgetState = { budget: null, entries: [] };
const money = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
});

/** "12,50" of "12.50" of "1.250,00" naar een getal; ongeldig wordt null. */
export function parseAmount(raw: string): number | null {
  let v = raw.trim().replace(/\s/g, "");
  if (!v) return null;
  if (v.includes(",")) v = v.replace(/\./g, "").replace(",", ".");
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n < 10_000_000 ? Math.round(n * 100) / 100 : null;
}

export function budgetSummary(s: BudgetState) {
  const spent = Math.round(s.entries.reduce((t, e) => t + e.amount, 0) * 100) / 100;
  const left = s.budget === null ? null : Math.round((s.budget - spent) * 100) / 100;
  const pct = s.budget ? Math.min(100, Math.round((spent / s.budget) * 100)) : 0;
  return { spent, left, pct };
}

export function BudgetCounter({ storageKey, suggestions = [], compact = false, remote }: { storageKey: string; suggestions?: string[]; compact?: boolean; remote?: BudgetRemote }) {
  const [state, setState] = useState<BudgetState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [budgetText, setBudgetText] = useState("");
  const [what, setWhat] = useState("");
  const [amountText, setAmountText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listId = useId();
  const key = `fp:budget:${storageKey}`;
  /** Opslag bij de planning: null = (nog) niet, "lezen" = alleen meekijken, "schrijven" = organisator. */
  const [shared, setShared] = useState<null | "lezen" | "schrijven">(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readOnly = shared === "lezen";

  const push = (next: BudgetState) => {
    if (!remote) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fetch(remote.url, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...remote.headers },
        body: JSON.stringify(next),
      }).catch(() => {});
    }, 700);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      const v = raw ? (JSON.parse(raw) as BudgetState) : EMPTY;
      const clean: BudgetState = {
        budget: typeof v.budget === "number" ? v.budget : null,
        entries: Array.isArray(v.entries) ? v.entries.filter((e) => e && typeof e.amount === "number" && typeof e.what === "string") : [],
      };
      setState(clean);
      setBudgetActive(clean.budget !== null);
      setBudgetText(clean.budget === null ? "" : String(clean.budget).replace(".", ","));
    } catch {
      /* geen opslag */
    }
    setLoaded(true);
    if (!remote) return;
    let stop = false;
    fetch(remote.url, { headers: remote.headers })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          d: {
            supported: boolean;
            canEdit: boolean;
            budget: BudgetState | null;
          } | null,
        ) => {
          if (stop || !d?.supported) return;
          setShared(d.canEdit ? "schrijven" : "lezen");
          if (d.budget) {
            setState(d.budget);
            setBudgetActive(d.budget.budget !== null);
            setBudgetText(d.budget.budget === null ? "" : String(d.budget.budget).replace(".", ","));
            try {
              localStorage.setItem(key, JSON.stringify(d.budget));
            } catch {
              /* geen opslag */
            }
          } else if (d.canEdit) {
            // Eerder alleen in deze browser bewaard? Dan zetten we het nu bij de planning.
            try {
              const raw = localStorage.getItem(key);
              const local = raw ? (JSON.parse(raw) as BudgetState) : null;
              if (local && (local.budget !== null || local.entries?.length)) push(local);
            } catch {
              /* niets */
            }
          }
        },
      )
      .catch(() => {});
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, remote?.url]);

  const save = (next: BudgetState) => {
    setState(next);
    setBudgetActive(next.budget !== null);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* geen opslag */
    }
    if (shared === "schrijven") push(next);
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseAmount(amountText);
    if (!what.trim()) return setError("Waaraan heb je het uitgegeven?");
    if (amount === null) return setError("Vul een bedrag in, bijvoorbeeld 12,50.");
    setError(null);
    save({
      ...state,
      entries: [
        ...state.entries,
        {
          id: Math.random().toString(36).slice(2, 10),
          what: what.trim().slice(0, 80),
          amount,
        },
      ],
    });
    setWhat("");
    setAmountText("");
  };

  const { spent, left, pct } = budgetSummary(state);
  const over = left !== null && left < 0;

  return (
    <section className={`card space-y-4 ${compact ? "p-5" : "p-6"}`} aria-labelledby={`${listId}-titel`}>
      <div>
        <h2 id={`${listId}-titel`} className="flex items-center gap-2 text-xl font-semibold">
          <Wallet className="h-5 w-5 text-accent" /> Budgetteller
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Houd bij wat je uitgeeft aan spullen, hapjes en drinken.{" "}
          {shared
            ? readOnly
              ? "Het budget dat de organisator bijhoudt."
              : "Bewaard bij je planning, ook op je andere apparaten. Je helpers kunnen meekijken."
            : "Alleen jij ziet dit, op dit apparaat."}
        </p>
      </div>

      {!readOnly && (
        <div>
          <label htmlFor={`${listId}-budget`} className="label">
            Mijn budget
          </label>
          <input
            id={`${listId}-budget`}
            className="input max-w-[12rem]"
            inputMode="decimal"
            placeholder="Bijv. 250"
            value={budgetText}
            onChange={(e) => {
              setBudgetText(e.target.value);
              save({ ...state, budget: parseAmount(e.target.value) });
            }}
          />
        </div>
      )}

      {loaded && (state.budget !== null || state.entries.length > 0) && (
        <div className="rounded-2xl bg-sand-50 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span>
              Uitgegeven: <strong className="text-ink">{money.format(spent)}</strong>
            </span>
            {left !== null && (
              <span className={over ? "font-semibold text-danger" : "text-ink-soft"}>{over ? `${money.format(-left)} over budget` : `Nog ${money.format(left)} over`}</span>
            )}
          </div>
          {state.budget !== null && (
            <div
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Deel van het budget uitgegeven"
            >
              <div className={`h-full rounded-full transition-all ${over ? "bg-danger" : pct > 85 ? "bg-gold" : "bg-sage"}`} style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
      )}

      {!readOnly && (
        <form onSubmit={add} className="grid gap-2 sm:grid-cols-[1fr_7rem_auto]">
          <input
            className="input"
            aria-label="Waaraan"
            placeholder="Waaraan? Bijv. ballonnen"
            value={what}
            onChange={(e) => setWhat(e.target.value)}
            list={suggestions.length ? `${listId}-opties` : undefined}
            maxLength={80}
          />
          <input className="input" aria-label="Bedrag" inputMode="decimal" placeholder="Bedrag" value={amountText} onChange={(e) => setAmountText(e.target.value)} />
          <button className="btn btn-secondary">
            <Plus className="h-4 w-4" /> Toevoegen
          </button>
          {suggestions.length > 0 && (
            <datalist id={`${listId}-opties`}>
              {suggestions.slice(0, 60).map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          )}
        </form>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}

      {state.entries.length > 0 && (
        <ul className="divide-y divide-sand-100 text-sm">
          {state.entries.map((e) => (
            <li key={e.id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1 truncate">{e.what}</span>
              <span className="tabular-nums font-medium">{money.format(e.amount)}</span>
              {!readOnly && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-label={`${e.what} verwijderen`}
                  onClick={() =>
                    save({
                      ...state,
                      entries: state.entries.filter((x) => x.id !== e.id),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
