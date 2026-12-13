"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, LogOut, Trash2 } from "lucide-react";

/** Nieuwsbrief aan/uit, uitloggen en account verwijderen. */
export function AccountSettings({ newsletter: initial, email }: { newsletter: boolean; email: string }) {
  const router = useRouter();
  const [newsletter, setNewsletter] = useState(initial);
  const [msg, setMsg] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wipePlans, setWipePlans] = useState(true);

  async function toggle(on: boolean) {
    setNewsletter(on);
    const r = await fetch("/api/account", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ newsletter: on }) }).catch(() => null);
    if (!r?.ok) {
      setNewsletter(!on);
      setMsg("Opslaan lukte niet. Probeer het opnieuw.");
    } else setMsg(on ? "Aangemeld voor de nieuwsbrief. Bedankt!" : "Afgemeld. Je krijgt geen nieuwsbrief meer.");
  }

  async function remove() {
    setBusy(true);
    const r = await fetch(wipePlans ? "/api/account" : "/api/account?bewaarFeesten=1", { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (r?.ok) {
      router.push("/?account=verwijderd");
      router.refresh();
    } else setMsg("Verwijderen lukte niet. Probeer het opnieuw.");
  }

  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={newsletter} onChange={(e) => toggle(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
        <span>
          <span className="font-semibold">Maandelijkse nieuwsbrief</span>
          <span className="block text-ink-soft">
            Eén keer per maand feestideeën en tips{email ? ` naar ${email}` : ""}. Vrijwillig, altijd weer uit te zetten.
          </span>
        </span>
      </label>
      {msg && (
        <p role="status" className="rounded-xl bg-sand-100 px-3 py-2 text-sm">
          {msg}
        </p>
      )}
      <div className="flex flex-wrap gap-2 border-t border-sand-100 pt-4">
        <a href="/api/account/gegevens" download className="btn btn-secondary btn-sm">
          <Download className="h-4 w-4" /> Download mijn gegevens
        </a>
        <form action="/api/auth/uitloggen" method="post">
          <button type="submit" className="btn btn-secondary btn-sm">
            <LogOut className="h-4 w-4" /> Uitloggen
          </button>
        </form>
        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} className="btn btn-ghost btn-sm text-danger">
            <Trash2 className="h-4 w-4" /> Account verwijderen
          </button>
        ) : (
          <div className="w-full rounded-2xl border border-danger/30 bg-white p-4 text-sm">
            <p className="font-semibold">Weet je het zeker?</p>
            <p className="mt-1 text-ink-soft">
              Je account, profiel, vrienden, chatberichten, Mijn mensen, cadeau-ideeën, favorieten en alle foto&apos;s van je fotomuren worden direct verwijderd. Dit kan niet ongedaan worden gemaakt.
            </p>
            <label className="mt-3 flex items-start gap-2">
              <input type="checkbox" checked={wipePlans} onChange={(e) => setWipePlans(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
              <span>Ook mijn opgeslagen feesten, wenslijsten en aanmeldlijsten verwijderen. Zet je dit uit, dan blijven ze op dit apparaat staan, zoals zonder account.</span>
            </label>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={remove} disabled={busy} className="btn btn-sm bg-danger text-white">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Ja, verwijder alles
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="btn btn-ghost btn-sm">
                Nee, terug
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
