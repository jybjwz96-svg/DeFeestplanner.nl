"use client";

import { trackMade } from "@/lib/track";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Gift, Loader2, Users } from "lucide-react";
import { BRING_MARKER } from "@/lib/wishlist";
import { AGE_OPTIONS, ageLabel } from "@/lib/giftIdeas";
import { errorText } from "@/lib/errorText";

export function WishlistCreate({ planId = null, defaultTitle = "", bring = false }: { planId?: string | null; defaultTitle?: string; bring?: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [forName, setForName] = useState("");
  const [surprise, setSurprise] = useState(false);
  const [age, setAge] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError(bring ? "Geef je lijst een titel." : "Geef je wenslijst een titel.");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/wenslijsten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), forName: bring ? BRING_MARKER : forName.trim(), surprise: bring ? false : surprise, planId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Aanmaken is niet gelukt. Probeer het opnieuw.");
      trackMade(bring ? "wie-neemt-wat-mee" : "wenslijst");
      router.push(`/wenslijst/${data.list.id}${!bring && age !== "" ? `?leeftijd=${age}` : ""}`);
    } catch (err) {
      setError(errorText(err, "Aanmaken is niet gelukt."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="flex items-center gap-2 text-2xl font-semibold">
        {bring ? <Users className="h-5 w-5 text-accent" /> : <Gift className="h-5 w-5 text-accent" />} {bring ? "Nieuwe meeneemlijst" : "Nieuwe wenslijst"}
      </h2>
      <div>
        <label htmlFor="wl-titel" className="label">
          Titel
        </label>
        <input id="wl-titel" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder={bring ? "Bijv. BBQ bij Sanne, wie neemt wat mee?" : "Bijv. Verlanglijstje van Sem (6 jaar)"} />
      </div>
      {!bring && (
      <>
      <div className="grid grid-cols-[1fr_8.5rem] gap-3">
        <div>
          <label htmlFor="wl-voor" className="label">
            Voor wie? <span className="font-normal text-ink-muted">(optioneel)</span>
          </label>
          <input id="wl-voor" className="input" value={forName} onChange={(e) => setForName(e.target.value)} maxLength={60} placeholder="Bijv. Sem" />
        </div>
        <div>
          <label htmlFor="wl-leeftijd" className="label">
            Leeftijd
          </label>
          <select id="wl-leeftijd" className="input" value={age} onChange={(e) => setAge(e.target.value)}>
            <option value="">Kies</option>
            {AGE_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a === 0 ? "Baby" : ageLabel(a)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {age !== "" && <p className="-mt-2 text-xs text-ink-muted">Na het maken zie je meteen cadeau-ideeën voor deze leeftijd.</p>}
      <label className="flex items-start gap-3 rounded-2xl bg-sand-50 p-3 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-accent)]" checked={surprise} onChange={(e) => setSurprise(e.target.checked)} />
        <span>
          <span className="font-medium">Verrassingsmodus</span>
          <span className="block text-ink-soft">Jij ziet niet wat gasten al hebben afgestreept. Handig als de jarige meekijkt. Je kunt dit later nog wijzigen.</span>
        </span>
      </label>
      </>
      )}
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}
      <button className="btn btn-primary w-full py-3" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : bring ? <Users className="h-4 w-4" /> : <Gift className="h-4 w-4" />} {bring ? "Maak meeneemlijst" : "Maak wenslijst"}
      </button>
      <p className="text-xs text-ink-muted">Geen account nodig. Je lijst is gekoppeld aan deze browser; gasten krijgen een eigen deellink.</p>
    </form>
  );
}
