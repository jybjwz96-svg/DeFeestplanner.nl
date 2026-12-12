"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, ImagePlus, Loader2, Plus, Share2, Trash2, X } from "lucide-react";
import type { PartyPageData } from "@/lib/db/accountExtra";
import { shrinkPhoto } from "@/lib/shrinkPhoto";

/** Editor voor de persoonlijke feestpagina (alleen ingelogde organisator). */
export function PartyPageEditor(props: {
  planId: string;
  planName: string;
  initial: PartyPageData;
  published: boolean;
  pageUrl: string | null;
  coverUrl: string | null;
  has: { rsvp: boolean; wishlist: boolean; wall: boolean };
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
      setMsg(e instanceof Error ? e.message : "Uploaden lukte niet.");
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="space-y-5">
        <section className="card space-y-4 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Omslag en titel</h2>
          {props.coverUrl ? (
            <div className="relative overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={props.coverUrl} alt="Omslagfoto" className="aspect-[16/9] w-full object-cover" />
              <button type="button" onClick={removeCover} className="btn btn-sm absolute right-2 top-2 bg-white/90" aria-label="Omslagfoto weghalen">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}
          <label className={`btn btn-secondary btn-sm cursor-pointer ${busy === "cover" ? "pointer-events-none opacity-60" : ""}`}>
            {busy === "cover" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {props.coverUrl ? "Andere omslagfoto" : "Omslagfoto kiezen"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files)} />
          </label>
          <div>
            <label htmlFor="fp-titel" className="label">
              Titel
            </label>
            <input id="fp-titel" className="input" maxLength={120} value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={props.planName} />
          </div>
          <div>
            <label htmlFor="fp-intro" className="label">
              Korte zin bovenaan (optioneel)
            </label>
            <input id="fp-intro" className="input" maxLength={160} value={d.intro} onChange={(e) => set({ intro: e.target.value })} placeholder="Bijv. Je bent van harte welkom!" />
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Wanneer en waar</h2>
          <p className="text-xs text-ink-muted">De datum komt uit je planning. Aanpassen kan bij Instellingen in je planning.</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="fp-van" className="label">
                Begintijd
              </label>
              <input id="fp-van" type="time" className="input" value={d.time} onChange={(e) => set({ time: e.target.value })} />
            </div>
            <div>
              <label htmlFor="fp-tot" className="label">
                Eindtijd
              </label>
              <input id="fp-tot" type="time" className="input" value={d.endTime} onChange={(e) => set({ endTime: e.target.value })} />
            </div>
          </div>
          <div>
            <label htmlFor="fp-plek" className="label">
              Locatie
            </label>
            <input id="fp-plek" className="input" maxLength={200} value={d.location} onChange={(e) => set({ location: e.target.value })} placeholder="Bijv. Dorpsstraat 1, Utrecht of de naam van de zaal" />
            <p className="mt-1 text-xs text-ink-muted">Iedereen met de link ziet dit. Deel de link dus alleen met je gasten.</p>
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Over het feest</h2>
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
        </section>

        <section className="card space-y-2 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Knoppen voor gasten</h2>
          {toggles.map(([key, label, available, hint]) => (
            <label key={key} className={`flex items-start gap-3 text-sm ${available ? "" : "opacity-60"}`}>
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-accent" disabled={!available} checked={available && (d[key] as boolean)} onChange={(e) => set({ [key]: e.target.checked } as Partial<PartyPageData>)} />
              <span>
                {label}
                {!available && <span className="block text-xs text-ink-muted">{hint}</span>}
              </span>
            </label>
          ))}
        </section>
      </div>

      <aside className="card space-y-3 p-5 lg:sticky lg:top-24">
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
      </aside>
    </div>
  );
}
