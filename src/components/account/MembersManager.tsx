"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/SmartLink";
import { Crown, Loader2, Plus, X } from "lucide-react";
import type { PersonCard } from "@/lib/db/social";

/**
 * Wie plant er mee? De organisator voegt vrienden toe of haalt ze weg; een mede-planner kan zelf stoppen.
 */
export function MembersManager({
  planId,
  role,
  me,
  owner,
  members,
  friends,
}: {
  planId: string;
  role: "eigenaar" | "mede";
  me: string;
  owner: PersonCard;
  members: PersonCard[];
  friends: PersonCard[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const memberIds = new Set(members.map((m) => m.id));
  const addable = friends.filter((f) => !memberIds.has(f.id));

  async function add(f: PersonCard) {
    setBusy(f.id);
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/samen`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ friendId: f.id }) }).catch(() => null);
    setBusy(null);
    if (!r?.ok) {
      const d = r ? await r.json().catch(() => ({})) : {};
      return setMsg(d.error ?? "Toevoegen lukte niet.");
    }
    router.refresh();
  }
  async function remove(id: string) {
    setBusy(id);
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/samen/${id}`, { method: "DELETE" }).catch(() => null);
    setBusy(null);
    if (!r?.ok) return setMsg("Dat lukte niet.");
    if (id === me) router.push("/account/feesten");
    else router.refresh();
  }

  const Person = ({ p, badge, action }: { p: PersonCard; badge?: React.ReactNode; action?: React.ReactNode }) => (
    <li className="flex items-center gap-2.5 py-2">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-soft to-sage-soft text-lg" aria-hidden>
        {p.avatar || "🙂"}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
        {p.name}
        {p.id === me && <span className="font-normal text-ink-muted"> (jij)</span>}
      </span>
      {badge}
      {action}
    </li>
  );

  return (
    <section className="card p-4 sm:p-5">
      <h2 className="font-sans text-base font-semibold tracking-normal">Wie plant er mee?</h2>
      <ul className="mt-1 divide-y divide-sand-100">
        <Person
          p={owner}
          badge={
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-dark">
              <Crown className="h-3 w-3" /> Organisator
            </span>
          }
        />
        {members.map((m) => (
          <Person
            key={m.id}
            p={m}
            action={
              role === "eigenaar" || m.id === me ? (
                <button type="button" onClick={() => remove(m.id)} disabled={busy === m.id} className="btn btn-ghost btn-sm px-2 text-xs" aria-label={m.id === me ? "Stoppen met meeplannen" : `${m.name} weghalen`}>
                  {busy === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : m.id === me ? "Stoppen" : <X className="h-4 w-4" />}
                </button>
              ) : null
            }
          />
        ))}
      </ul>

      {role === "eigenaar" && (
        <div className="mt-3 border-t border-sand-100 pt-3">
          <p className="text-sm font-semibold">Vrienden toevoegen</p>
          {addable.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {addable.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => add(f)} disabled={busy === f.id} className="chip border-sand-200 bg-white font-semibold text-ink hover:border-accent hover:text-accent">
                    {busy === f.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} {f.avatar} {f.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-ink-muted">{friends.length ? "Al je vrienden plannen mee." : "Je hebt nog geen vrienden op De Feestplanners."}</p>
          )}
          <Link href="/account/mensen#vrienden" className="mt-2 inline-block text-sm font-semibold text-accent underline">
            Nieuwe vriend uitnodigen
          </Link>
          <p className="mt-2 text-xs text-ink-muted">Mede-planners kunnen de checklist en taken bijwerken en meechatten. Fotomuur, feestpagina en verwijderen blijven alleen voor jou.</p>
        </div>
      )}
      {msg && <p className="mt-2 text-sm text-accent-dark">{msg}</p>}
    </section>
  );
}
