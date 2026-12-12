"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, ImagePlus, Loader2, Plus, Share2, Trash2, X } from "lucide-react";
import type { PartyPageData } from "@/lib/db/accountExtra";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { PAGE_EMOJIS, PAGE_THEMES, pageTheme } from "@/lib/partyPageTheme";
import { PartyCard } from "@/components/partypage/PartyCard";
import { errorText } from "@/lib/errorText";

/** Tijden per kwartier, beginnend in de ochtend (makkelijker kiezen op de telefoon dan een tijdklokje). */
const TIMES = Array.from({ length: 96 }, (_, i) => {
  const m = ((i + 28) % 96) * 15;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

/** Editor voor de persoonlijke feestpagina (alleen ingelogde organisator). */
export function PartyPageEditor(props: {
  planId: string;
  planName: string;
  initial: PartyPageData;
  published: boolean;
  pageUrl: string | null;
  coverUrl: string | null;
  has: { rsvp: boolean; wishlist: boolean; wall: boolean };
  date: string | null;
}) {
  const { planId, has } = props;
  const router = useRouter();
  const [d, setD] = useState<PartyPageData>(props.initial);
  const [published, setPublished] = useState(props.published);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState(!!props.pageUrl);
  const set = (p: Partial<PartyPageData>) => {
    setD((x) => ({ ...x, ...p }));
    setSaved(false);
  };

  async function save(pub = published) {
    setBusy("save");
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/feestpagina`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ published: pub, data: { ...d, program: d.program.filter((p) => p.text.trim()) } }) }).catch(() => null);
    const res = r ? await r.json().catch(() => ({})) : {};
    setBusy(null);
    if (!r?.ok) return setMsg(res.error ?? "Opslaan lukte niet.");
    setSaved(true);
    setMsg(pub ? "Bewaard. Je pagina staat klaar om te delen." : "Bewaard. De pagina is nu verborgen voor gasten.");
    router.refresh();
  }

  async function upload(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setBusy("cover");
    setMsg("");
    try {
      if (!props.pageUrl) await save();
      const { blob } = await shrinkPhoto(f, 1600);
      const form = new FormData();
      form.set("foto", blob, "omslag.jpg");
      const r = await fetch(`/api/plans/${planId}/feestpagina/omslag`, { method: "POST", body: form });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Uploaden lukte niet.");
      router.refresh();
    } catch (e) {
      setMsg(errorText(e, "Uploaden lukte niet."));
    } finally {
      setBusy(null);
    }
  }

  async function removeCover() {
    setBusy("cover");
    await fetch(`/api/plans/${planId}/feestpagina/omslag`, { method: "DELETE" }).catch(() => null);
    setBusy(null);
    router.refresh();
  }

  async function copy() {
    if (!props.pageUrl) return;
    await navigator.clipboard.writeText(props.pageUrl).then(
      () => setMsg("Link gekopieerd."),
      () => setMsg(props.pageUrl!),
    );
  }

  const toggles: [keyof PartyPageData, string, boolean, string][] = [
    ["showRsvp", "Knop 'Ik kom!' (aanmelden)", has.rsvp, "Maak eerst een uitnodiging met aanmelden"],
    ["showWishlist", "Knop naar de wenslijst", has.wishlist, "Maak eerst een wenslijst bij dit feest"],
    ["showPhotoWall", "Knop naar de fotomuur", has.wall, "Maak eerst een fotomuur bij dit feest"],
  ];

  const theme = pageTheme(d.theme);
  const preview = (
    <PartyCard
      data={d}
      fallbackTitle={props.planName}
      date={props.date}
      coverUrl={props.coverUrl}
      preview
      actions={has.rsvp && d.showRsvp ? <span className="btn pointer-events-none w-full text-white" style={{ background: theme.accent, color: theme.ink === "#FFFFFF" ? "#22264A" : "#fff" }}>🙋 Ik kom!</span> : undefined}
    />
  );

  return (
    <div className="grid gap-6 pb-24 lg:grid-cols-[1fr_22rem] lg:items-start lg:pb-0">
      <div className="space-y-5">
        {/* Live voorbeeld (telefoon: bovenaan) */}
        <section className="lg:hidden">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Zo ziet je pagina eruit</p>
          <div className="mx-auto max-w-sm">{preview}</div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">1. Kies je stijl</h2>
          <div>
            <span className="label">Kleur</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PAGE_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => set({ theme: t.id })}
                  aria-pressed={d.theme === t.id}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-1.5 text-[11px] font-semibold transition ${d.theme === t.id ? "border-ink" : "border-transparent hover:border-sand-300"}`}
                >
                  <span className="h-10 w-12 rounded-xl" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, boxShadow: `inset 0 -6px 0 ${t.accent}` }} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Plaatje bovenaan</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PAGE_EMOJIS.map((e) => (
                <button key={e} type="button" onClick={() => set({ emoji: e })} aria-pressed={d.emoji === e} aria-label={`Plaatje ${e}`} className={`grid h-10 w-10 place-items-center rounded-xl border-2 text-xl transition ${d.emoji === e ? "border-accent bg-accent-soft" : "border-sand-200 bg-white"}`}>
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className={`btn btn-secondary btn-sm cursor-pointer ${busy === "cover" ? "pointer-events-none opacity-60" : ""}`}>
              {busy === "cover" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {props.coverUrl ? "Andere foto" : "Of kies een eigen foto"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files)} />
            </label>
            {props.coverUrl && (
              <button type="button" onClick={removeCover} className="btn btn-ghost btn-sm">
                <X className="h-4 w-4" /> Foto weghalen
              </button>
            )}
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">2. De basis</h2>
          <div>
            <label htmlFor="fp-titel" className="label">
              Titel
            </label>
            <input id="fp-titel" className="input" maxLength={120} value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={props.planName} />
          </div>
          <div>
            <label htmlFor="fp-intro" className="label">
              Korte zin boven de titel
            </label>
            <input id="fp-intro" className="input" maxLength={160} value={d.intro} onChange={(e) => set({ intro: e.target.value })} placeholder="Bijv. Kom je ook?" />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["Kom je ook?", "Save the date", "Je bent uitgenodigd!", "Het is feest!"].map((x) => (
                <button key={x} type="button" onClick={() => set({ intro: x })} className="chip border-sand-200 bg-white text-xs">
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="fp-van" className="label">
                Begintijd
              </label>
              <select id="fp-van" className="input" value={d.time} onChange={(e) => set({ time: e.target.value })}>
                <option value="">Kies…</option>
                {d.time && !TIMES.includes(d.time) && <option value={d.time}>{d.time}</option>}
                {TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fp-tot" className="label">
                Eindtijd
              </label>
              <select id="fp-tot" className="input" value={d.endTime} onChange={(e) => set({ endTime: e.target.value })}>
                <option value="">Geen</option>
                {d.endTime && !TIMES.includes(d.endTime) && <option value={d.endTime}>{d.endTime}</option>}
                {TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="fp-plek" className="label">
              Locatie
            </label>
            <input id="fp-plek" className="input" maxLength={200} value={d.location} onChange={(e) => set({ location: e.target.value })} placeholder="Bijv. Dorpsstraat 1, Utrecht" />
          </div>
          <p className="text-xs text-ink-muted">De datum komt uit je planning. Iedereen met de link ziet deze gegevens, deel hem dus alleen met je gasten.</p>
        </section>

        <details className="card group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-lg font-semibold tracking-normal">
            3. Meer vertellen <span className="text-sm font-normal text-ink-muted group-open:hidden">(optioneel) ▾</span>
          </summary>
          <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="fp-omschrijving" className="label">
              Persoonlijke omschrijving
            </label>
            <textarea id="fp-omschrijving" className="input min-h-24" maxLength={2000} value={d.description} onChange={(e) => set({ description: e.target.value })} placeholder="Vertel je gasten waar ze zich op kunnen verheugen." />
          </div>
          <div>
            <span className="label">Programma</span>
            <ul className="mt-1 space-y-2">
              {d.program.map((p, i) => (
                <li key={i} className="flex gap-2">
                  <input aria-label="Tijd" type="time" className="input w-28 shrink-0" value={p.time} onChange={(e) => set({ program: d.program.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} />
                  <input aria-label="Onderdeel" className="input flex-1" maxLength={160} value={p.text} onChange={(e) => set({ program: d.program.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} placeholder="Bijv. taart aansnijden" />
                  <button type="button" onClick={() => set({ program: d.program.filter((_, j) => j !== i) })} className="btn btn-ghost btn-sm px-2" aria-label="Onderdeel weghalen">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            {d.program.length < 20 && (
              <button type="button" onClick={() => set({ program: [...d.program, { time: "", text: "" }] })} className="btn btn-ghost btn-sm mt-2">
                <Plus className="h-4 w-4" /> Onderdeel toevoegen
              </button>
            )}
          </div>
          <div>
            <label htmlFor="fp-info" className="label">
              Praktische informatie
            </label>
            <textarea id="fp-info" className="input min-h-20" maxLength={1500} value={d.practical} onChange={(e) => set({ practical: e.target.value })} placeholder="Bijv. parkeren, dresscode, cadeautip, kinderen welkom" />
          </div>
            <div className="space-y-2">
            <p className="label">Knoppen voor gasten</p>
          {toggles.map(([key, label, available, hint]) => (
            <label key={key} className={`flex items-start gap-3 text-sm ${available ? "" : "opacity-60"}`}>
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-accent" disabled={!available} checked={available && (d[key] as boolean)} onChange={(e) => set({ [key]: e.target.checked } as Partial<PartyPageData>)} />
              <span>
                {label}
                {!available && <span className="block text-xs text-ink-muted">{hint}</span>}
              </span>
            </label>
          ))}
            </div>
          </div>
        </details>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="hidden lg:block">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Zo ziet je pagina eruit</p>
          {preview}
        </div>
        <div className="card space-y-3 p-5">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Delen</h2>
        <button type="button" onClick={() => save()} disabled={busy === "save"} className="btn btn-primary w-full">
          {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {saved ? "Bewaard" : "Bewaar pagina"}
        </button>
        {props.pageUrl && (
          <>
            <a href={props.pageUrl} target="_blank" rel="noreferrer" className="btn btn-secondary w-full">
              <ExternalLink className="h-4 w-4" /> Bekijk als gast
            </a>
            <div className="flex gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(`🎉 ${d.title || props.planName}: alle info staat hier ${props.pageUrl}`)}`} target="_blank" rel="noreferrer" className="btn btn-sm flex-1 bg-[#128C7E] text-white hover:bg-[#0e6f64]">
                <Share2 className="h-4 w-4" /> WhatsApp
              </a>
              <button type="button" onClick={copy} className="btn btn-secondary btn-sm flex-1">
                <Copy className="h-4 w-4" /> Link
              </button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-5 w-5 accent-accent"
                checked={published}
                onChange={(e) => {
                  setPublished(e.target.checked);
                  save(e.target.checked);
                }}
              />
              Zichtbaar voor gasten met de link
            </label>
          </>
        )}
        {msg && (
          <p role="status" className="break-all rounded-xl bg-sand-100 px-3 py-2 text-sm">
            {msg}
          </p>
        )}
        <p className="text-xs text-ink-muted">Alleen mensen met de link zien de pagina. Hij staat niet in Google.</p>
        </div>
      </aside>

      {/* Telefoon: altijd een bewaarknop onderaan in beeld */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg gap-2">
          <button type="button" onClick={() => save()} disabled={busy === "save"} className="btn btn-primary flex-1">
            {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {saved ? "Bewaard" : "Bewaar pagina"}
          </button>
          {props.pageUrl && saved && (
            <a href={`https://wa.me/?text=${encodeURIComponent(`🎉 ${d.title || props.planName}: alle info staat hier ${props.pageUrl}`)}`} target="_blank" rel="noreferrer" className="btn flex-1 bg-[#128C7E] text-white hover:bg-[#0e6f64]">
              <Share2 className="h-4 w-4" /> Deel
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
