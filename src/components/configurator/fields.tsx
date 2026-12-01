"use client";

import type { ReactNode } from "react";

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-danger">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export function ChoiceGroup<T extends string>({
  value,
  onChange,
  options,
  name,
  columns = 3,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; description?: string; icon?: ReactNode }[];
  name: string;
  columns?: 2 | 3 | 4;
}) {
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <div role="radiogroup" aria-label={name} className={`grid gap-3 ${cols}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
              active ? "border-accent bg-accent-soft/60 ring-4 ring-accent/10" : "border-sand-200 bg-white hover:border-sand-400"
            }`}
          >
            {o.icon && <span className={`mt-0.5 ${active ? "text-accent" : "text-ink-muted"}`}>{o.icon}</span>}
            <span>
              <span className="block text-sm font-semibold text-ink">{o.label}</span>
              {o.description && <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{o.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function NumberStepper({
  value,
  onChange,
  min = 0,
  max = 100000,
  step = 1,
  id,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  id?: string;
  label: string;
}) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div className="inline-flex items-center rounded-xl border border-sand-300 bg-white">
      <button type="button" aria-label={`${label} verlagen`} className="px-3 py-2 text-lg text-ink-soft hover:text-ink disabled:opacity-30" disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        aria-label={label}
        className="w-20 border-x border-sand-200 py-2 text-center text-sm font-semibold tabular-nums focus:outline-none"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value === "" ? min : clamp(Number(e.target.value)))}
      />
      <button type="button" aria-label={`${label} verhogen`} className="px-3 py-2 text-lg text-ink-soft hover:text-ink disabled:opacity-30" disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
        +
      </button>
    </div>
  );
}

export function BudgetBar({ total, budget }: { total: number; budget: number }) {
  if (budget <= 0) return null;
  const pct = Math.min(100, (total / budget) * 100);
  const over = total > budget;
  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Budgetgebruik">
        <div className={`h-full rounded-full transition-all duration-500 ${over ? "bg-danger" : pct > 85 ? "bg-gold" : "bg-sage"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
