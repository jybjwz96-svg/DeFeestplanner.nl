"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/SmartLink";
import { AlarmClock, Camera, Check, ChevronDown, Globe, Loader2, Repeat, Star, MessagesSquare } from "lucide-react";
import type { Review } from "@/lib/db/account";
import { nextYearDate, nextYearName } from "@/lib/repeatPlan";
import { formatDate } from "@/lib/planner/tasks";

export interface AccountExtrasData {
  loggedIn: boolean;
  photoCount: number;
  hasWall: boolean;
  review: Review | null;
  hasPage?: boolean;
  reminderCount?: number;
  memberCount?: number;
}

/**
 * Extra's in de planning die je alleen met een (gratis, niet verplicht) account krijgt:
 * fotomuur, terugblik en feest herhalen. Zonder account: één korte regel met uitleg.
 */
export function AccountExtras({ planId, planName, date, data }: { planId: string; planName: string; date: string | null; data: AccountExtrasData }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState<Review>(data.review ?? { rating: null, good: "", better: "", notes: "", finished: false });
  const [saved, setSaved] = useState(!!data.review);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  if (!data.loggedIn) {
    return (
      <section className="no-print flex flex-col gap-3 rounded-[var(--radius-card)] border border-dashed border-sand-300 bg-white/60 p-4 sm:flex-row sm:items-center lg:col-span-3">
        <p className="flex-1 text-sm text-ink-soft">
          <span className="font-semibold text-ink">✨ Extra met een gratis account:</span> fotomuur met QR-code voor je gasten, feest herhalen volgend jaar en een terugblik. Niet verplicht; je
          planning werkt ook zo.
        </p>
        <Link href={`/inloggen?terug=/planning/${planId}`} className="btn btn-secondary btn-sm shrink-0">
          Bekijk de extra&apos;s
        </Link>
      </section>
    );
  }

  async function saveReview() {
    setBusy("review");
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/terugblik`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(review) }).catch(() => null);
    setBusy(null);
    if (r?.ok) {
      setSaved(true);
      setOpen(false);
    } else setMsg("Opslaan lukte niet. Probeer het opnieuw.");
  }

  async function repeat() {
    setBusy("repeat");
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/herhalen`, { method: "POST" }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok && d.id) router.push(`/planning/${d.id}?nieuw=1`);
    else {
      setBusy(null);
      setMsg(d.error ?? "Herhalen lukte niet. Probeer het opnieuw.");
    }
  }

  const next = nextYearDate(date);
  return (
    <section className="no-print card p-5 sm:p-6 lg:col-span-3">
      <h2 className="font-sans text-lg font-semibold tracking-normal">Extra&apos;s van je account</h2>
      <ul className="mt-2 divide-y divide-sand-200">
        <li className="flex items-center gap-3 py-3">
          <Camera className="h-5 w-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Fotomuur</span>
            <span className="block text-sm text-ink-soft">{data.hasWall ? `${data.photoCount} ${data.photoCount === 1 ? "foto" : "foto's"} van gasten` : "Gasten sturen foto's via een QR-code"}</span>
          </span>
          <Link href={`/planning/${planId}/fotos`} className={`btn btn-sm shrink-0 ${data.hasWall ? "btn-secondary" : "btn-primary"}`}>
            {data.hasWall ? "Album" : "Maak QR-code"}
          </Link>
        </li>
        <li className="py-3">
          <div className="flex items-center gap-3">
            <Star className="h-5 w-5 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Terugblik</span>
              <span className="block text-sm text-ink-soft">{saved && review.rating ? `Cijfer ${review.rating}${review.better ? " · tips voor volgende keer bewaard" : ""}` : "Hoe ging het? Bewaar tips voor volgende keer"}</span>
            </span>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn btn-secondary btn-sm shrink-0">
              {saved ? "Bekijk" : "Invullen"} <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
            </button>
          </div>
          {open && (
            <div className="mt-3 space-y-3 rounded-2xl bg-sand-50 p-4">
              <div>
                <span className="label">Cijfer voor je feest</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReview((r) => ({ ...r, rating: n }))}
                      aria-pressed={review.rating === n}
                      className={`h-9 w-9 rounded-full border text-sm font-semibold ${review.rating === n ? "border-ink bg-ink text-white" : "border-sand-200 bg-white"}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="tb-goed" className="label">
                  Wat ging goed?
                </label>
                <textarea id="tb-goed" className="input min-h-16" maxLength={1000} value={review.good} onChange={(e) => setReview((r) => ({ ...r, good: e.target.value }))} placeholder="Bijv. de taart was een hit, speurtocht werkte goed" />
              </div>
              <div>
                <label htmlFor="tb-beter" className="label">
                  Volgende keer anders
                </label>
                <textarea id="tb-beter" className="input min-h-16" maxLength={1000} value={review.better} onChange={(e) => setReview((r) => ({ ...r, better: e.target.value }))} placeholder="Bijv. meer stoelen, minder chips, eerder beginnen" />
                <p className="mt-1 text-xs text-ink-muted">Herhaal je dit feest, dan staan deze tips er meteen bij.</p>
              </div>
              <div>
                <label htmlFor="tb-notes" className="label">
                  Herinneringen en bijzonderheden (optioneel)
                </label>
                <textarea id="tb-notes" className="input min-h-16" maxLength={2000} value={review.notes ?? ""} onChange={(e) => setReview((r) => ({ ...r, notes: e.target.value }))} placeholder="Bijv. oma hield een speech, Sem kreeg zijn eerste fiets" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-accent" checked={!!review.finished} onChange={(e) => setReview((r) => ({ ...r, finished: e.target.checked }))} />
                Feest is afgerond: zet het in mijn feestarchief
              </label>
              <button type="button" onClick={saveReview} disabled={busy === "review"} className="btn btn-primary btn-sm">
                {busy === "review" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Bewaren
              </button>
            </div>
          )}
        </li>
        <li className="flex items-center gap-3 py-3">
          <MessagesSquare className="h-5 w-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Samen plannen en chat</span>
            <span className="block text-sm text-ink-soft">{data.memberCount ? `${data.memberCount} ${data.memberCount === 1 ? "vriend plant" : "vrienden plannen"} mee` : "Plan met vrienden en chat over het feest"}</span>
          </span>
          <Link href={`/planning/${planId}/chat`} className="btn btn-secondary btn-sm shrink-0">
            {data.memberCount ? "Open" : "Start"}
          </Link>
        </li>
        <li className="flex items-center gap-3 py-3">
          <Globe className="h-5 w-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Feestpagina</span>
            <span className="block text-sm text-ink-soft">{data.hasPage ? "Je eigen pagina voor gasten staat klaar" : "Eigen pagina met programma, info en aftelklok"}</span>
          </span>
          <Link href={`/planning/${planId}/feestpagina`} className="btn btn-secondary btn-sm shrink-0">
            {data.hasPage ? "Bewerk" : "Maak"}
          </Link>
        </li>
        <li className="flex items-center gap-3 py-3">
          <AlarmClock className="h-5 w-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Herinneringen</span>
            <span className="block text-sm text-ink-soft">{data.reminderCount ? `${data.reminderCount} ingesteld voor dit feest` : "Inkopen, uitnodigen, reserveren: op tijd een seintje"}</span>
          </span>
          <Link href={`/account/herinneringen?feest=${planId}`} className="btn btn-secondary btn-sm shrink-0">
            {data.reminderCount ? "Bekijk" : "Instellen"}
          </Link>
        </li>
        <li className="flex items-center gap-3 py-3">
          <Repeat className="h-5 w-5 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Feest herhalen</span>
            <span className="block text-sm text-ink-soft">
              Nieuwe planning &lsquo;{nextYearName(planName)}&rsquo;{next ? ` op ${formatDate(next, { day: "numeric", month: "long", year: "numeric" })}` : ""}, met alles al klaar.
            </span>
          </span>
          <button type="button" onClick={repeat} disabled={busy === "repeat"} className="btn btn-secondary btn-sm shrink-0">
            {busy === "repeat" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Herhaal
          </button>
        </li>
      </ul>
      {msg && (
        <p role="alert" className="mt-2 rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
          {msg}
        </p>
      )}
    </section>
  );
}
