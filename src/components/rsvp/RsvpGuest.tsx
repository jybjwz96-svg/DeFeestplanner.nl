"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, PartyPopper, X } from "lucide-react";
import type { PublicRsvp } from "@/lib/wishlist";
import { errorText } from "@/lib/errorText";

type Mine = { itemId: number; claimKey: string; name: string; persons: number; coming: boolean; message: string };
const storageKey = (token: string) => `fp_rsvp_${token}`;

/** Gast laat weten of hij komt. Zijn eigen antwoord blijft in deze browser bewaard, zodat hij het kan wijzigen. */
export function RsvpGuest({ token, initial }: { token: string; initial: PublicRsvp }) {
  const [view, setView] = useState(initial);
  const [mine, setMine] = useState<Mine | null>(null);
  const [editing, setEditing] = useState(true);
  const [name, setName] = useState("");
  const [persons, setPersons] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<"ja" | "nee" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(token));
      const saved = raw ? (JSON.parse(raw) as Mine) : null;
      if (saved?.itemId) {
        setMine(saved);
        setEditing(false);
        setName(saved.name);
        setPersons(saved.persons);
        setMessage(saved.message);
      } else setName(window.localStorage.getItem("fp_gast_naam") ?? "");
    } catch {
      // geen opslag
    }
  }, [token]);

  const answer = async (coming: boolean) => {
    if (!name.trim()) {
      setError("Vul eerst je naam in.");
      return;
    }
    setBusy(coming ? "ja" : "nee");
    setError(null);
    try {
      const res = await fetch(`/api/aanmelden/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), persons, coming, message: message.trim(), previous: mine ? { itemId: mine.itemId, claimKey: mine.claimKey } : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Dat lukte niet. Probeer het opnieuw.");
      const next: Mine = { itemId: data.itemId, claimKey: data.claimKey, name: name.trim(), persons, coming, message: message.trim() };
      setMine(next);
      setView(data.view);
      setEditing(false);
      try {
        window.localStorage.setItem(storageKey(token), JSON.stringify(next));
        window.localStorage.setItem("fp_gast_naam", name.trim());
      } catch {
        // geen opslag: antwoord is wel verstuurd
      }
    } catch (e) {
      setError(errorText(e, "Dat lukte niet."));
    }
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      {mine && !editing ? (
        <section className="card p-6 text-center">
          {mine.coming ? <PartyPopper className="mx-auto h-8 w-8 text-accent" /> : <Check className="mx-auto h-8 w-8 text-sage" />}
          <p className="mt-2 text-xl font-semibold">{mine.coming ? `Top, ${mine.name}! Je staat op de lijst.` : `Jammer, ${mine.name}. Bedankt dat je het laat weten.`}</p>
          {mine.coming && mine.persons > 1 && <p className="text-sm text-ink-soft">Met {mine.persons} personen.</p>}
          <button type="button" className="btn btn-ghost mt-3" onClick={() => setEditing(true)}>
            Antwoord wijzigen
          </button>
        </section>
      ) : (
        <section className="card space-y-4 p-6">
          <h2 className="text-2xl font-semibold">Kom je?</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
            <div>
              <label htmlFor="r-naam" className="label">
                Je naam
              </label>
              <input id="r-naam" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Bijv. Sanne" autoComplete="given-name" />
            </div>
            <div>
              <label htmlFor="r-personen" className="label">
                Met hoeveel?
              </label>
              <input id="r-personen" type="number" min={1} max={20} className="input" value={persons} onChange={(e) => setPersons(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} />
            </div>
          </div>
          <div>
            <label htmlFor="r-bericht" className="label">
              Berichtje <span className="font-normal text-ink-muted">(optioneel, alleen de organisator ziet dit)</span>
            </label>
            <input id="r-bericht" className="input" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} placeholder="Bijv. ik ben vegetarisch" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-primary" onClick={() => answer(true)} disabled={!!busy}>
              {busy === "ja" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Ik kom
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => answer(false)} disabled={!!busy}>
              {busy === "nee" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Ik kan niet
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </section>
      )}

      <section className="rounded-3xl bg-sand-50 p-6">
        <h2 className="text-lg font-semibold">
          {view.persons === 0 ? "Nog niemand aangemeld" : `${view.persons} ${view.persons === 1 ? "persoon komt" : "personen komen"}`}
        </h2>
        {view.coming.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {view.coming.map((c, i) => (
              <li key={`${c.name}-${i}`} className="chip">
                {c.name}
                {c.persons > 1 ? ` +${c.persons - 1}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
