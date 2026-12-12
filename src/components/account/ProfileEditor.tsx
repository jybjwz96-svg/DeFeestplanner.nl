"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Lock } from "lucide-react";
import type { Profile } from "@/lib/db/social";
import { PROFILE_AVATARS } from "@/lib/accountValidation";

const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/** Mijn profiel: alles vrijwillig. Rechts zie je meteen hoe vrienden je zien. */
export function ProfileEditor({ initial, googleName, partyNames }: { initial: Profile; googleName: string; partyNames: string[] }) {
  const router = useRouter();
  const [p, setP] = useState<Profile>(initial);
  const [year, setYear] = useState(initial.birthYear ? String(initial.birthYear) : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (patch: Partial<Profile>) => {
    setP((x) => ({ ...x, ...patch }));
    setMsg(null);
  };
  const shown = p.displayName.trim() || googleName.trim().split(/\s+/)[0] || "Feestvriend";
  const thisYear = new Date().getFullYear();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const y = year.trim() ? Number(year) : null;
    if (y !== null && (!Number.isInteger(y) || y < 1900 || y > thisYear)) {
      setMsg({ ok: false, text: "Vul een geldig geboortejaar in (of laat het leeg)." });
      return;
    }
    setBusy(true);
    const r = await fetch("/api/account/profiel", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...p, birthYear: y }) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      const d = r ? await r.json().catch(() => ({})) : {};
      setMsg({ ok: false, text: d.error ?? "Bewaren lukte niet. Probeer het opnieuw." });
      return;
    }
    setMsg({ ok: true, text: "Je profiel is bewaard." });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="grid gap-5 lg:grid-cols-[1fr_18rem] lg:items-start">
      <div className="card space-y-5 p-5">
        <div>
          <span className="label">Kies je plaatje</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PROFILE_AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => set({ avatar: p.avatar === a ? "" : a })}
                aria-pressed={p.avatar === a}
                aria-label={`Plaatje ${a}`}
                className={`grid h-11 w-11 place-items-center rounded-2xl border-2 text-xl transition ${p.avatar === a ? "border-accent bg-accent-soft" : "border-sand-200 bg-white hover:border-sand-400"}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="pr-naam" className="label">
            Naam die vrienden zien
          </label>
          <input id="pr-naam" className="input" maxLength={40} value={p.displayName} onChange={(e) => set({ displayName: e.target.value })} placeholder={googleName.split(/\s+/)[0] || "Bijv. Joey"} />
          <p className="mt-1 text-xs text-ink-muted">Leeg laten? Dan gebruiken we je voornaam van Google.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pr-plaats" className="label">
              Woonplaats
            </label>
            <input id="pr-plaats" className="input" maxLength={60} value={p.city} onChange={(e) => set({ city: e.target.value })} placeholder="Bijv. Utrecht" autoComplete="address-level2" />
          </div>
          <div>
            <label htmlFor="pr-feest" className="label">
              Favoriete feest
            </label>
            <input id="pr-feest" className="input" maxLength={60} list="pr-feesten" value={p.favoriteParty} onChange={(e) => set({ favoriteParty: e.target.value })} placeholder="Bijv. Oud en Nieuw" />
            <datalist id="pr-feesten">
              {partyNames.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <span className="label">Verjaardag</span>
          <div className="mt-1 grid grid-cols-[5rem_1fr_6rem] gap-2">
            <select aria-label="Dag" className="input" value={p.birthDay ?? ""} onChange={(e) => set({ birthDay: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Dag</option>
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
            <select aria-label="Maand" className="input" value={p.birthMonth ?? ""} onChange={(e) => set({ birthMonth: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Maand</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <input aria-label="Geboortejaar (optioneel)" className="input" inputMode="numeric" maxLength={4} placeholder="Jaar" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} />
          </div>
          <p className="mt-1 text-xs text-ink-muted">Je geboortejaar ziet niemand; dat is alleen voor jezelf.</p>
        </div>

        <div>
          <label htmlFor="pr-over" className="label">
            Over mij
          </label>
          <textarea id="pr-over" className="input min-h-20" maxLength={300} value={p.about} onChange={(e) => set({ about: e.target.value })} placeholder="Bijv. Altijd in voor een themafeest, dol op karaoke 🎤" />
        </div>

        <fieldset className="rounded-2xl bg-sand-50 p-4">
          <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold">
            <Lock className="h-4 w-4" /> Wat zien je vrienden?
          </legend>
          <label className="mt-1 flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" checked={p.shareBirthday} onChange={(e) => set({ shareBirthday: e.target.checked })} />
            <span>Mijn verjaardag (dag en maand), zodat vrienden hem niet vergeten</span>
          </label>
          <label className="mt-2 flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" checked={p.shareCity} onChange={(e) => set({ shareCity: e.target.checked })} />
            <span>Mijn woonplaats</span>
          </label>
          <p className="mt-2 text-xs text-ink-muted">Je naam en plaatje zien vrienden altijd. Je e-mailadres en geboortejaar nooit. Niemand anders ziet je profiel.</p>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Profiel bewaren
          </button>
          {msg && <p className={`text-sm ${msg.ok ? "text-sage" : "text-accent-dark"}`}>{msg.text}</p>}
        </div>
      </div>

      <aside className="card p-5 text-center lg:sticky lg:top-24">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Zo zien vrienden je</p>
        <div className="mx-auto mt-3 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-accent-soft to-sage-soft text-4xl">{p.avatar || "🙂"}</div>
        <p className="mt-2 text-lg font-semibold">{shown}</p>
        {p.shareCity && p.city.trim() && <p className="text-sm text-ink-soft">📍 {p.city.trim()}</p>}
        {p.shareBirthday && p.birthDay && p.birthMonth && (
          <p className="text-sm text-ink-soft">
            🎂 {p.birthDay} {MONTHS[p.birthMonth - 1]}
          </p>
        )}
        {p.favoriteParty.trim() && <p className="mt-1 text-sm text-ink-soft">🎉 Favoriet: {p.favoriteParty.trim()}</p>}
        {p.about.trim() && <p className="mt-3 rounded-2xl bg-sand-50 p-3 text-sm italic text-ink-soft">&ldquo;{p.about.trim()}&rdquo;</p>}
      </aside>
    </form>
  );
}
