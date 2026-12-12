"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Gift, Loader2, Undo2 } from "lucide-react";
import { type PublicWishlist, isBringList, listWords } from "@/lib/wishlist";
import { WishShopLinks } from "./WishShopLinks";
import { AffiliateNotice } from "@/components/ProductLinks";
import { errorText } from "@/lib/errorText";

/** Sleutels waarmee deze gast zijn eigen afstreping ongedaan kan maken; alleen in deze browser. */
const storageKey = (token: string) => `fp_wens_${token}`;

function readKeys(token: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(storageKey(token));
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

function writeKeys(token: string, keys: Record<string, string>) {
  try {
    window.localStorage.setItem(storageKey(token), JSON.stringify(keys));
  } catch {
    // privévenster of opslag geblokkeerd: afstrepen werkt, ongedaan maken alleen in deze sessie
  }
}

/** Wenslijst zoals gasten hem zien: cadeau afstrepen ("Ik koop dit") of dat ongedaan maken. */
export function WishlistGuest({ token, initial }: { token: string; initial: PublicWishlist }) {
  const [list, setList] = useState(initial);
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setKeys(readKeys(token));
    try {
      setName(window.localStorage.getItem("fp_gast_naam") ?? "");
    } catch {
      // geen opslag
    }
  }, [token]);

  const post = async (body: unknown) => {
    const res = await fetch(`/api/cadeaulijst/${encodeURIComponent(token)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      // lijst opnieuw ophalen, zodat de gast ziet wat er intussen is veranderd
      const fresh = await fetch(`/api/cadeaulijst/${encodeURIComponent(token)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (fresh) setList(fresh);
      throw new Error(data.error ?? "Dat lukte niet. Probeer het opnieuw.");
    }
    return data;
  };

  const claim = async (itemId: number) => {
    setBusy(itemId);
    setError(null);
    try {
      const data = await post({ action: "claim", itemId, name: name.trim() });
      const next = { ...keys, [itemId]: data.claimKey as string };
      setKeys(next);
      writeKeys(token, next);
      setList(data.list);
      try {
        window.localStorage.setItem("fp_gast_naam", name.trim());
      } catch {
        // geen opslag
      }
    } catch (e) {
      setError(errorText(e, "Dat lukte niet."));
    }
    setBusy(null);
  };

  const unclaim = async (itemId: number) => {
    const claimKey = keys[itemId];
    if (!claimKey) return;
    setBusy(itemId);
    setError(null);
    try {
      const data = await post({ action: "unclaim", itemId, claimKey });
      const next = { ...keys };
      delete next[itemId];
      setKeys(next);
      writeKeys(token, next);
      setList(data.list);
    } catch (e) {
      setError(errorText(e, "Dat lukte niet."));
    }
    setBusy(null);
  };

  const open = list.items.filter((i) => !i.claimed).length;
  const bring = isBringList(list);
  const w = listWords(bring);

  return (
    <div className="space-y-6">
      <section className="card space-y-3 p-6">
        <label htmlFor="gast-naam" className="label">
          Je naam <span className="font-normal text-ink-muted">(optioneel, zien andere gasten bij wat jij afstreept)</span>
        </label>
        <input id="gast-naam" className="input max-w-sm" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Bijv. Tante Ria" />
        <p className="text-sm text-ink-soft">
          Nog {open} van de {list.items.length} {list.items.length === 1 ? w.one : w.many} vrij. Klik op <strong>{w.action}</strong> zodat {bring ? "er niets dubbel komt" : "niemand anders hetzelfde koopt"}.
        </p>
      </section>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      {list.items.length === 0 ? (
        <p className="card p-6 text-ink-soft">Er staat nog niets op deze {w.noun}.</p>
      ) : (
        <ul className="card divide-y divide-sand-100">
          {list.items.map((i) => {
            const mine = !!keys[i.id];
            return (
              <li key={i.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
                <Gift className={`hidden h-5 w-5 shrink-0 sm:block ${i.claimed ? "text-ink-muted" : "text-accent"}`} />
                <div className="min-w-0 flex-1">
                  <p className={`font-medium ${i.claimed ? "text-ink-muted line-through" : ""}`}>
                    {i.name}
                    {i.qty > 1 && <span className="ml-1 text-sm font-normal text-ink-muted">× {i.qty}</span>}
                  </p>
                  {i.note && <p className="text-sm text-ink-soft">{i.note}</p>}
                  {i.claimed ? (
                    <p className="mt-1 text-xs font-medium text-sage">{mine ? w.mine : `${w.taken}${i.claimedName ? ` door ${i.claimedName}` : ""}`}</p>
                  ) : bring ? null : (
                    <div className="mt-2">
                      <WishShopLinks name={i.name} url={i.url} />
                    </div>
                  )}
                </div>
                <div className="shrink-0">
                  {!i.claimed ? (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => claim(i.id)} disabled={busy === i.id}>
                      {busy === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} {w.action}
                    </button>
                  ) : mine ? (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => unclaim(i.id)} disabled={busy === i.id}>
                      {busy === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Undo2 className="h-3.5 w-3.5" />} Toch niet
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {!bring && <AffiliateNotice />}
    </div>
  );
}
