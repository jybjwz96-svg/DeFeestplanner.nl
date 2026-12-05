"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, MessageCircle, RefreshCw, Trash2, X } from "lucide-react";
import { RSVP_PATH, type WishlistDetail, rsvpEntries, rsvpSummary } from "@/lib/wishlist";

/** Overzicht voor de organisator: wie komen er, met hoeveel, en wie kan niet. */
export function RsvpHost({ initial }: { initial: WishlistDetail }) {
  const router = useRouter();
  const [detail, setDetail] = useState(initial);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<number | "list" | "refresh" | null>(null);
  const base = `/api/wenslijsten/${detail.list.id}`;
  useEffect(() => setOrigin(window.location.origin), []);

  const entries = rsvpEntries(detail.items);
  const sum = rsvpSummary(entries);
  const link = `${origin}${RSVP_PATH(detail.list.shareToken)}`;
  const text = `${detail.list.title}: laat je even weten of je komt? ${link}`;

  const refresh = async () => {
    setBusy("refresh");
    const r = await fetch(base).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    if (r) setDetail(r);
    setBusy(null);
  };
  const remove = async (id: number) => {
    if (!window.confirm("Deze reactie verwijderen?")) return;
    setBusy(id);
    const ok = await fetch(`${base}/items/${id}`, { method: "DELETE" }).then((x) => x.ok).catch(() => false);
    if (ok) setDetail((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }));
    setBusy(null);
  };
  const removeList = async () => {
    if (!window.confirm("Weet je zeker dat je deze aanmeldlijst wilt verwijderen? De link werkt daarna niet meer.")) return;
    setBusy("list");
    const ok = await fetch(base, { method: "DELETE" }).then((x) => x.ok).catch(() => false);
    if (ok) router.push("/uitnodiging");
    else setBusy(null);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // kopiëren niet toegestaan
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-accent-soft p-3 text-accent-dark">
            <p className="font-display text-3xl font-semibold tabular-nums">{sum.persons}</p>
            <p className="text-xs">personen komen</p>
          </div>
          <div className="rounded-2xl bg-sand-100 p-3">
            <p className="font-display text-3xl font-semibold tabular-nums">{sum.yes}</p>
            <p className="text-xs text-ink-soft">keer &ldquo;ik kom&rdquo;</p>
          </div>
          <div className="rounded-2xl bg-sand-100 p-3">
            <p className="font-display text-3xl font-semibold tabular-nums">{sum.no}</p>
            <p className="text-xs text-ink-soft">kunnen niet</p>
          </div>
        </div>
        <section className="card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">Reacties</h2>
            <button type="button" className="btn btn-ghost px-3 py-1.5 text-sm" onClick={refresh} disabled={busy === "refresh"}>
              <RefreshCw className={`h-4 w-4 ${busy === "refresh" ? "animate-spin" : ""}`} /> Ververs
            </button>
          </div>
          {entries.length === 0 ? (
            <p className="mt-3 text-ink-soft">Nog geen reacties. Deel de link hiernaast (of hieronder op je telefoon) met je gasten.</p>
          ) : (
            <ul className="mt-3 divide-y divide-sand-200">
              {[...entries].sort((a, b) => Number(b.coming) - Number(a.coming)).map((e) => (
                <li key={e.id} className="flex items-start gap-3 py-2.5">
                  {e.coming ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-sage" aria-label="Komt" /> : <X className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-label="Kan niet" />}
                  <div className="min-w-0 flex-1">
                    <p className={`font-medium ${e.coming ? "" : "text-ink-muted line-through"}`}>
                      {e.name}
                      {e.coming && e.persons > 1 && <span className="font-normal text-ink-soft"> · {e.persons} personen</span>}
                    </p>
                    {e.message && <p className="text-sm text-ink-soft">&ldquo;{e.message}&rdquo;</p>}
                  </div>
                  <button type="button" className="rounded-full p-1.5 text-ink-muted hover:bg-sand-100 hover:text-red-700" onClick={() => remove(e.id)} disabled={busy === e.id} aria-label={`Reactie van ${e.name} verwijderen`}>
                    {busy === e.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <aside className="space-y-3">
        <section className="card space-y-3 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Link voor je gasten</h2>
          <p className="break-all rounded-xl bg-sand-50 p-2 text-sm">{link}</p>
          <div className="grid grid-cols-2 gap-2">
            <a className="btn btn-primary" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <button type="button" className="btn btn-secondary" onClick={copy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Gekopieerd" : "Kopieer"}
            </button>
          </div>
          <p className="text-xs text-ink-muted">Gasten zien wie er komen. Berichtjes en wie niet kan, zie alleen jij.</p>
        </section>
        <button type="button" className="text-sm text-ink-muted underline hover:text-red-700" onClick={removeList} disabled={busy === "list"}>
          Aanmeldlijst verwijderen
        </button>
      </aside>
    </div>
  );
}
