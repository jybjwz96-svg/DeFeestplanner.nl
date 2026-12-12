"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, RefreshCw, UserMinus, UserPlus } from "lucide-react";
import type { PersonCard } from "@/lib/db/social";

const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/**
 * Vrienden op De Feestplanners: je persoonlijke uitnodigingslink delen en je vriendenlijst.
 * Met vrienden kun je samen een feest plannen en chatten.
 */
export function FriendsPanel({ inviteUrl, friends, intro }: { inviteUrl: string; friends: PersonCard[]; intro?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(inviteUrl);
  const [list, setList] = useState(friends);
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const share = `🎉 Word je vrienden met mij op De Feestplanners? Dan kunnen we samen feesten plannen en chatten. ${url}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMsg("Link gekopieerd.");
    } catch {
      setMsg(url);
    }
  }
  async function renew() {
    const r = await fetch("/api/account/vrienden/link", { method: "POST" }).catch(() => null);
    if (!r?.ok) return setMsg("Nieuwe link maken lukte niet.");
    const d = await r.json();
    setUrl(url.replace(/[^/]+$/, d.token));
    setMsg("Nieuwe link gemaakt. De oude werkt niet meer.");
  }
  async function remove(f: PersonCard) {
    setList((l) => l.filter((x) => x.id !== f.id));
    setConfirm(null);
    const r = await fetch(`/api/account/vrienden/${f.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) {
      setList((l) => [...l, f]);
      setMsg("Verwijderen lukte niet.");
    } else router.refresh();
  }

  return (
    <section id="vrienden" className="card scroll-mt-24 p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-2xl" aria-hidden>
          👋
        </span>
        <div className="min-w-0">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Vrienden ({list.length})</h2>
          <p className="text-sm text-ink-soft">{intro ?? "Nodig vrienden uit. Daarna kun je samen een feest plannen en chatten."}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-sand-50 p-3">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <UserPlus className="h-4 w-4 text-accent" /> Stuur je uitnodiging
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer" className="btn btn-sm bg-[#128C7E] text-white hover:bg-[#0e6f64]">
            Via WhatsApp
          </a>
          <button type="button" onClick={copy} className="btn btn-secondary btn-sm">
            <Copy className="h-4 w-4" /> Kopieer link
          </button>
          <button type="button" onClick={renew} className="btn btn-ghost btn-sm" title="Maak een nieuwe link; de oude werkt dan niet meer">
            <RefreshCw className="h-4 w-4" /> Nieuwe link
          </button>
        </div>
        {msg && <p className="mt-2 break-all text-xs text-ink-soft">{msg}</p>}
      </div>

      {list.length ? (
        <ul className="mt-4 divide-y divide-sand-100">
          {list.map((f) => (
            <li key={f.id} className="flex items-start gap-3 py-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-soft to-sage-soft text-xl" aria-hidden>
                {f.avatar || "🙂"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{f.name}</span>
                <span className="flex flex-wrap gap-x-3 text-xs text-ink-muted">
                  {f.birthDay && f.birthMonth && (
                    <span>
                      🎂 {f.birthDay} {MONTHS[f.birthMonth - 1]}
                    </span>
                  )}
                  {f.city && <span>📍 {f.city}</span>}
                  {f.favoriteParty && <span>🎉 {f.favoriteParty}</span>}
                </span>
                {f.about && <span className="mt-0.5 block text-sm italic text-ink-soft">&ldquo;{f.about}&rdquo;</span>}
              </span>
              {confirm === f.id ? (
                <span className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => remove(f)} className="btn btn-sm bg-danger text-white">
                    Weghalen
                  </button>
                  <button type="button" onClick={() => setConfirm(null)} className="btn btn-ghost btn-sm">
                    Nee
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirm(f.id)} className="rounded-full p-2 text-ink-muted hover:bg-danger-soft hover:text-danger" aria-label={`${f.name} als vriend weghalen`}>
                  <UserMinus className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-ink-muted">Nog geen vrienden. Stuur je link naar iemand met wie je graag feesten plant.</p>
      )}
    </section>
  );
}
