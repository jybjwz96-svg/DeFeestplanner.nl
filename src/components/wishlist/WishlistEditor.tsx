"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/SmartLink";
import { AlertTriangle, Check, EyeOff, Gift, Loader2, Mail, Pencil, Plus, Trash2, X } from "lucide-react";
import type { WishItem, WishlistDetail } from "@/lib/wishlist";
import { BRING_SUGGESTIONS, WISHLIST_PATH, forNameOf, isBringList, linkLabel, listWords, nameFromUrl, safeUrl } from "@/lib/wishlist";
import { WishShopLinks } from "./WishShopLinks";
import { GiftIdeas } from "./GiftIdeas";
import { ageFromText, type Age } from "@/lib/giftIdeas";
import { ShareLink } from "./ShareLink";
import { AffiliateNotice } from "@/components/ProductLinks";
import { errorText } from "@/lib/errorText";

type Draft = { name: string; url: string; note: string; qty: number };
const EMPTY: Draft = { name: "", url: "", note: "", qty: 1 };

/** Beheer van een wenslijst door de maker. */
export function WishlistEditor({ initial, initialAge = null }: { initial: WishlistDetail; initialAge?: Age | null }) {
  const router = useRouter();
  const [detail, setDetail] = useState(initial);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editing, setEditing] = useState<{ id: number; draft: Draft } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { list, items } = detail;
  const bring = isBringList(list);
  const w = listWords(bring);

  async function call<T>(url: string, method: string, body?: unknown): Promise<T | null> {
    setError(null);
    try {
      const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Dat lukte niet. Probeer het opnieuw.");
      return data as T;
    } catch (e) {
      setError(errorText(e, "Dat lukte niet."));
      return null;
    }
  }

  const base = `/api/wenslijsten/${list.id}`;

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const link = draft.url.trim() ? safeUrl(draft.url.trim()) : null;
    if (draft.url.trim() && !link) return setError("Deze link klopt niet. Kopieer hem opnieuw uit de webshop.");
    const name = draft.name.trim() || (link ? nameFromUrl(link) ?? `Cadeau van ${linkLabel(link)}` : "");
    if (!name) return setError(`Vul in wat er op de ${w.noun} moet.`);
    setBusy("add");
    const r = await call<{ item: WishItem }>(`${base}/items`, "POST", { ...draft, name, url: link });
    if (r) {
      setDetail((d) => ({ ...d, items: [...d.items, r.item] }));
      setDraft(EMPTY);
    }
    setBusy(null);
  };

  /** Cadeau-idee met één tik op de lijst (zie GiftIdeas). */
  const addIdea = async (name: string, url: string | null): Promise<boolean> => {
    const r = await call<{ item: WishItem }>(`${base}/items`, "POST", { name, url, note: "", qty: 1 });
    if (r) setDetail((d) => ({ ...d, items: [...d.items, r.item] }));
    return !!r;
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusy(`edit-${editing.id}`);
    const r = await call<{ item: WishItem }>(`${base}/items/${editing.id}`, "PATCH", { ...editing.draft, url: editing.draft.url.trim() || null });
    if (r) {
      // in verrassingsmodus geen afstreep-informatie tonen
      const item = list.surprise ? { ...r.item, claimed: false, claimedName: "" } : r.item;
      setDetail((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }));
      setEditing(null);
    }
    setBusy(null);
  };

  const remove = async (id: number) => {
    setBusy(`del-${id}`);
    if (await call(`${base}/items/${id}`, "DELETE")) setDetail((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }));
    setBusy(null);
  };

  const setSurprise = async (surprise: boolean) => {
    setBusy("surprise");
    const r = await call<WishlistDetail>(base, "PATCH", { surprise });
    if (r) setDetail(r);
    setBusy(null);
  };

  const removeList = async () => {
    if (!window.confirm(`Weet je zeker dat je deze ${w.noun} wilt verwijderen? De deellink werkt daarna niet meer.`)) return;
    setBusy("list");
    if (await call(base, "DELETE")) router.push(bring ? "/wie-neemt-wat-mee" : "/wenslijst");
    else setBusy(null);
  };

  const claimedCount = items.filter((i) => i.claimed).length;
  const shareText = bring
    ? `${list.title}: kies wat jij meeneemt, dan komt er niets dubbel.`
    : `${list.title}${forNameOf(list) ? ` (voor ${forNameOf(list)})` : ""}: kijk wat er op de wenslijst staat en streep af wat jij koopt, zo komen er geen dubbele cadeaus.`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-6">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            <Plus className="h-5 w-5 text-accent" /> {w.add}
          </h2>
          <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-[1fr_6rem]">
            {!bring && (
            <div className="sm:col-span-2">
              <label htmlFor="w-link" className="label">
                Link uit een webshop <span className="font-normal text-ink-muted">(optioneel)</span>
              </label>
              <input
                id="w-link"
                className="input"
                inputMode="url"
                value={draft.url}
                onChange={(e) => {
                  const url = e.target.value;
                  const auto = !draft.name.trim() || draft.name === nameFromUrl(draft.url);
                  setDraft({ ...draft, url, name: auto ? nameFromUrl(url) ?? draft.name : draft.name });
                }}
                maxLength={1000}
                placeholder="Plak de link, bijv. van Intertoys"
              />
              <p className="mt-1 text-xs text-ink-muted">Van elke webshop. De naam vullen we vanzelf in, die kun je nog aanpassen.</p>
            </div>
            )}
            <div>
              <label htmlFor="w-naam" className="label">
                Wat staat er op de lijst?
              </label>
              <input id="w-naam" className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={120} placeholder={w.placeholder} />
            </div>
            <div>
              <label htmlFor="w-aantal" className="label">
                Aantal
              </label>
              <input id="w-aantal" type="number" min={1} max={99} className="input" value={draft.qty} onChange={(e) => setDraft({ ...draft, qty: Math.max(1, Math.min(99, Number(e.target.value) || 1)) })} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="w-notitie" className="label">
                Notitie <span className="font-normal text-ink-muted">(optioneel)</span>
              </label>
              <input id="w-notitie" className="input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} maxLength={300} placeholder={w.notePlaceholder} />
            </div>
            <button className="btn btn-primary sm:col-span-2" disabled={busy === "add"}>
              {busy === "add" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Toevoegen
            </button>
          </form>
          {bring && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {BRING_SUGGESTIONS.filter((x) => !items.some((i) => i.name.toLowerCase() === x.toLowerCase())).map((x) => (
                <button key={x} type="button" className="chip hover:border-accent hover:text-accent" onClick={() => setDraft({ ...draft, name: x })}>
                  + {x}
                </button>
              ))}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
            </p>
          )}
        </section>

        {!bring && (
          <GiftIdeas
            listId={list.id}
            initialAge={initialAge ?? ageFromText(`${list.title} ${forNameOf(list)}`)}
            taken={new Set(items.map((i) => i.name.toLowerCase()))}
            onAdd={addIdea}
          />
        )}

        <section className="card p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-2 text-2xl font-semibold">
              <Gift className="h-5 w-5 text-accent" /> De {w.noun}
            </h2>
            <p className="text-sm text-ink-muted">
              {items.length} {items.length === 1 ? w.one : w.many}
              {!list.surprise && items.length > 0 && ` · ${claimedCount} afgestreept`}
            </p>
          </div>
          {list.surprise && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2 text-xs text-ink-soft">
              <EyeOff className="h-3.5 w-3.5" /> Verrassingsmodus staat aan: je ziet niet wat er al is afgestreept.
            </p>
          )}
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">{w.empty}</p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-100">
              {items.map((i) =>
                editing?.id === i.id ? (
                  <li key={i.id} className="space-y-2 py-4">
                    <input className="input" aria-label="Naam" value={editing.draft.name} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, name: e.target.value } })} maxLength={120} />
                    <input className="input" aria-label="Link" placeholder="https://…" value={editing.draft.url} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, url: e.target.value } })} maxLength={1000} />
                    <div className="flex gap-2">
                      <input className="input" aria-label="Notitie" placeholder="Notitie" value={editing.draft.note} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, note: e.target.value } })} maxLength={300} />
                      <input className="input w-20" aria-label="Aantal" type="number" min={1} max={99} value={editing.draft.qty} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, qty: Math.max(1, Math.min(99, Number(e.target.value) || 1)) } })} />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn btn-primary btn-sm" onClick={saveEdit} disabled={busy === `edit-${i.id}`}>
                        <Check className="h-3.5 w-3.5" /> Opslaan
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>
                        <X className="h-3.5 w-3.5" /> Annuleren
                      </button>
                    </div>
                  </li>
                ) : (
                  <li key={i.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <p className={`font-medium ${i.claimed ? "text-ink-muted line-through" : ""}`}>
                        {i.name}
                        {i.qty > 1 && <span className="ml-1 text-sm font-normal text-ink-muted">× {i.qty}</span>}
                      </p>
                      {i.note && <p className="text-sm text-ink-soft">{i.note}</p>}
                      {i.claimed && <p className="mt-1 text-xs font-medium text-sage">{bring ? "Neemt mee" : "Afgestreept"}{i.claimedName ? `${bring ? ":" : " door"} ${i.claimedName}` : ""}</p>}
                      {!bring && (
                        <div className="mt-2">
                          <WishShopLinks name={i.name} url={i.url} />
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing({ id: i.id, draft: { name: i.name, url: i.url ?? "", note: i.note, qty: i.qty } })} aria-label={`${i.name} bewerken`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(i.id)} disabled={busy === `del-${i.id}`} aria-label={`${i.name} verwijderen`}>
                        {busy === `del-${i.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}
          {!bring && <AffiliateNotice className="mt-4" />}
        </section>
      </div>

      <aside className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="text-xl font-semibold">Deel met je gasten</h2>
          <p className="text-sm text-ink-soft">{w.share}</p>
          <ShareLink path={WISHLIST_PATH(list.shareToken)} title={list.title} text={shareText} />
          <Link href={`/uitnodiging?wenslijst=${encodeURIComponent(list.shareToken)}`} className="btn btn-secondary w-full">
            <Mail className="h-4 w-4" /> Uitnodiging maken met deze {w.noun}
          </Link>
        </section>

        <section className="card space-y-3 p-6">
          <h2 className="text-xl font-semibold">Instellingen</h2>
          {!bring && (
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-accent)]" checked={list.surprise} disabled={busy === "surprise"} onChange={(e) => setSurprise(e.target.checked)} />
            <span>
              <span className="font-medium">Verrassingsmodus</span>
              <span className="block text-ink-soft">Verberg voor jezelf (en de jarige) wat er al is afgestreept. Gasten zien het wel.</span>
            </span>
          </label>
          )}
          {list.planId && (
            <Link href={`/planning/${list.planId}`} className="btn btn-ghost btn-sm">
              Terug naar je planning
            </Link>
          )}
          <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={removeList} disabled={busy === "list"}>
            <Trash2 className="h-3.5 w-3.5" /> {bring ? "Meeneemlijst" : "Wenslijst"} verwijderen
          </button>
        </section>
      </aside>
    </div>
  );
}
