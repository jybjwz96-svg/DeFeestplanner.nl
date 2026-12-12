"use client";

import Link from "@/components/SmartLink";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Download, ImagePlus, Lightbulb, Loader2, MessageCircle, Printer, Share2, Sparkles, UserCheck, X } from "lucide-react";
import { STYLES, unsplash } from "@/data/styles";
import { shopById, shopHomeUrl } from "@/lib/shops";

const KAARTJE2GO = shopById("kaartje2go")!;
import { trackMade } from "@/lib/track";
import { STICKERS, defaultsFor, fileName, inviteIdeas, referralUrl, shareText, thankYouDefaults, type CardKind, type InvitationData, type InviteIdea } from "@/lib/invitation";
import { RSVP_PATH, rsvpForName } from "@/lib/wishlist";
import { CARD_H, CARD_W, DESIGNS, cardPalette, drawInvitation, siteFonts } from "./drawInvitation";
import { errorText } from "@/lib/errorText";

export interface PartyOption {
  slug: string;
  name: string;
  styles: string[];
  /** Sfeerfoto van het feesttype (optioneel), voor het ontwerp "Met foto". */
  imageUrl?: string | null;
}

const textsFor = (kind: CardKind, slug: string, name?: string) => (kind === "bedankt" ? thankYouDefaults(slug) : defaultsFor(slug, name));

function initialData(parties: PartyOption[], partyType: string, kind: CardKind): InvitationData {
  const party = parties.find((p) => p.slug === partyType);
  return {
    ...textsFor(kind, party?.slug ?? "", party?.name),
    kind,
    date: "",
    time: "",
    endTime: "",
    location: "",
    host: "",
    styleId: party?.styles[0] ?? STYLES[0].id,
    partyType: party?.slug ?? "",
    design: "feest",
  };
}

export function InvitationMaker({
  parties,
  initialParty,
  wishlistToken = "",
  planId = "",
  kind = "uitnodiging",
  backHref = "",
}: {
  parties: PartyOption[];
  initialParty: string;
  wishlistToken?: string;
  /** Planning waaraan de aanmeldlijst gekoppeld wordt (alleen als je de organisator bent). */
  planId?: string;
  /** "bedankt" maakt een bedankkaartje: zonder datum, plaats en wenslijst. */
  kind?: CardKind;
  /** Kom je uit een planning? Dan staat er onder de knoppen een weg terug. */
  backHref?: string;
}) {
  const thanks = kind === "bedankt";
  const DRAFT_KEY = thanks ? "fp_bedankkaartje" : "fp_uitnodiging";
  const [data, setData] = useState<InvitationData>(() => initialData(parties, initialParty, kind));
  const [textTouched, setTextTouched] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loaded = useRef(false);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [showAllStyles, setShowAllStyles] = useState(false);
  /** Eigen foto (alleen in deze browser, wordt niet geüpload). */
  const [ownPhoto, setOwnPhoto] = useState<HTMLImageElement | null>(null);

  const style = STYLES.find((s) => s.id === data.styleId) ?? STYLES[0];
  const party = parties.find((p) => p.slug === data.partyType);
  const design = data.design ?? "feest";
  // Foto voor het ontwerp "Met foto": eerst die van de stijl, anders die van het feest.
  const photoUrl = style.photos[0] ? unsplash(style.photos[0].id, 1080, 600) : party?.imageUrl ? party.imageUrl.replace("w=1600", "w=1080") : "";
  // Stijlen die bij het feest passen eerst; de rest achter "Meer thema's".
  const suggested = party?.styles.length ? party.styles : STYLES.slice(0, 8).map((s) => s.id);
  const visibleStyles = showAllStyles ? STYLES : STYLES.filter((s) => suggested.includes(s.id) || s.id === data.styleId);

  // Concept terughalen (alleen als er geen feesttype in de link stond).
  useEffect(() => {
    if (!initialParty) {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<InvitationData>;
          setData((d) => ({ ...d, ...saved, kind }));
          setTextTouched(true);
        }
      } catch {
        /* geen opslag beschikbaar */
      }
    }
    // Komt de bezoeker vanuit de planner? Dan staat de feestdatum er alvast in.
    const datum = new URLSearchParams(window.location.search).get("datum");
    if (datum && /^\d{4}-\d{2}-\d{2}$/.test(datum)) setData((d) => ({ ...d, date: datum }));
    // Komt de bezoeker vanaf een kinderfeest-thema? Dan staat de passende stijl alvast klaar.
    const stijl = new URLSearchParams(window.location.search).get("stijl");
    if (stijl && STYLES.some((x) => x.id === stijl)) setData((d) => ({ ...d, styleId: stijl }));
    // Komt de bezoeker vanaf een wenslijst? Dan zetten we die link er alvast in.
    if (wishlistToken) setData((d) => ({ ...d, wishlistUrl: `${window.location.origin}/cadeaulijst/${wishlistToken}` }));
    loaded.current = true;
    try {
      const probe = new File([new Blob(["x"], { type: "image/png" })], "test.png", { type: "image/png" });
      setCanShareFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShareFiles(false);
    }
    // Lettertypen laden voordat we tekenen, anders gebruikt het canvas een standaardletter.
    const f = siteFonts();
    Promise.all([
      document.fonts.load(`600 80px ${f.display}`),
      document.fonts.load(`italic 400 40px ${f.display}`),
      document.fonts.load(`500 40px ${f.sans}`),
      document.fonts.load(`600 32px ${f.sans}`),
    ])
      .catch(() => undefined)
      .then(() => setFontsReady((n) => n + 1));
  }, [initialParty, wishlistToken, DRAFT_KEY, kind]);

  // Concept bewaren
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch {
      /* geen opslag beschikbaar */
    }
  }, [data, DRAFT_KEY]);

  // Foto laden (alleen nodig voor "Met foto"). crossOrigin zodat downloaden blijft werken.
  useEffect(() => {
    if (design !== "foto" || !photoUrl || ownPhoto) {
      setPhoto(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => !cancelled && setPhoto(img);
    img.onerror = () => !cancelled && setPhoto(null);
    img.src = photoUrl;
    return () => {
      cancelled = true;
    };
  }, [design, photoUrl, ownPhoto]);

  // Tekenen
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) drawInvitation(ctx, data, style.palette, siteFonts(), design === "foto" ? (ownPhoto ?? photo) : null);
  }, [data, style, fontsReady, design, photo, ownPhoto]);

  const set = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => {
    if (key === "intro" || key === "title" || key === "note") setTextTouched(true);
    setData((d) => ({ ...d, [key]: value }));
  };

  const applyIdea = (idea: InviteIdea) => {
    setTextTouched(true);
    setData((d) => ({ ...d, intro: idea.intro, title: idea.title, note: idea.note, dresscode: idea.dresscode ?? d.dresscode ?? "", sticker: idea.sticker ?? d.sticker }));
  };

  const pickPhoto = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOwnPhoto(img);
      setData((d) => ({ ...d, design: "foto" }));
    };
    img.src = url;
  };

  const choosePartyType = (slug: string) => {
    const party = parties.find((p) => p.slug === slug);
    setData((d) => ({
      ...d,
      partyType: slug,
      ...(textTouched ? {} : textsFor(kind, slug, party?.name)),
      styleId: party && !party.styles.includes(d.styleId) ? party.styles[0] ?? d.styleId : d.styleId,
    }));
  };

  const toBlob = () =>
    new Promise<Blob>((resolve, reject) => {
      const c = canvasRef.current;
      if (!c) return reject(new Error("geen canvas"));
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("leeg"))), "image/png");
    });

  // Eén keer per kaart tellen dat er een uitnodiging (of bedankkaartje niet) is gemaakt.
  const counted = useRef(false);
  const countMade = () => {
    if (counted.current || thanks) return;
    counted.current = true;
    trackMade("uitnodiging", data.partyType);
  };

  const download = async () => {
    countMade();
    setBusy(true);
    try {
      const blob = await toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName(data.title, kind);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      // foto kon niet mee (bijv. geblokkeerd): teken zonder foto, dan kan het opnieuw
      setPhoto(null);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    countMade();
    setBusy(true);
    try {
      const blob = await toBlob();
      const file = new File([blob], fileName(data.title, kind), { type: "image/png" });
      await navigator.share({ files: [file], title: data.title || (thanks ? "Bedankt" : "Uitnodiging"), text: shareText(data) });
    } catch {
      /* gebruiker annuleerde het delen */
    } finally {
      setBusy(false);
    }
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText(data));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* klembord niet beschikbaar */
    }
  };

  // Titel en datum van de aanmeldlijst gelijk houden met de kaart (even wachten tot er niet meer getypt wordt).
  const synced = useRef("");
  useEffect(() => {
    if (!data.rsvpId) return;
    const title = (data.title.trim() || "Mijn feest").slice(0, 80);
    const forName = rsvpForName(data.date, data.time, data.endTime);
    const key = `${data.rsvpId}|${title}|${forName}`;
    if (!synced.current) {
      synced.current = key;
      return;
    }
    if (synced.current === key) return;
    const t = setTimeout(() => {
      synced.current = key;
      fetch(`/api/wenslijsten/${data.rsvpId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, forName }) }).catch(() => undefined);
    }, 1000);
    return () => clearTimeout(t);
  }, [data.rsvpId, data.title, data.date, data.time, data.endTime]);

  // Aanmelden aanzetten: maakt een aanmeldlijst en zet de link in de deeltekst.
  const startRsvp = async () => {
    setRsvpBusy(true);
    setRsvpError(null);
    try {
      const res = await fetch("/api/wenslijsten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: (data.title.trim() || "Mijn feest").slice(0, 80), forName: rsvpForName(data.date, data.time, data.endTime), surprise: false, planId: planId || null }),
      });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error ?? "Dat lukte niet. Probeer het opnieuw.");
      synced.current = `${r.list.id}|${r.list.title}|${r.list.forName}`;
      trackMade("aanmeldlijst", data.partyType);
      setData((d) => ({ ...d, rsvpId: r.list.id, rsvpUrl: `${window.location.origin}${RSVP_PATH(r.list.shareToken)}` }));
    } catch (e) {
      setRsvpError(errorText(e, "Dat lukte niet."));
    }
    setRsvpBusy(false);
  };

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(shareText(data))}`;

  const ideas = thanks ? [] : inviteIdeas(data.partyType);
  const fixedColors = cardPalette(design, style.palette) !== style.palette;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-8">
      {/* Op de telefoon staat de kaart bovenaan, zodat je meteen ziet wat je maakt. */}
      <div id="kaart" className="min-w-0 scroll-mt-20 space-y-3 lg:sticky lg:top-24 lg:order-last">
        <div className="mx-auto max-w-[19rem] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lift)] sm:max-w-sm lg:max-w-none">
          <canvas
            ref={canvasRef}
            width={CARD_W}
            height={CARD_H}
            className="block h-auto w-full"
            role="img"
            aria-label={`Voorbeeld van ${thanks ? "het bedankkaartje" : "de uitnodiging"}: ${data.title}`}
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
          <button type="button" className="btn btn-primary" onClick={download} disabled={busy}>
            <Download className="h-4 w-4" /> Downloaden
          </button>
          {canShareFiles && (
            <button type="button" className="btn btn-secondary" onClick={share} disabled={busy}>
              <Share2 className="h-4 w-4" /> Delen
            </button>
          )}
          <a className="btn btn-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={countMade}>
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <button type="button" className="btn btn-ghost" onClick={copyText}>
            {copied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />} {copied ? "Gekopieerd" : "Tekst kopiëren"}
          </button>
        </div>
        {backHref && (
          <a href={backHref} className="flex items-center justify-center gap-1.5 text-sm font-semibold text-accent underline">
            Klaar? Terug naar je planning →
          </a>
        )}
        <div className="hidden space-y-3 lg:block">
          <PrintAndTip thanks={thanks} partyType={data.partyType} kind={kind} />
        </div>
      </div>

      <form className="card min-w-0 space-y-6 p-5 sm:p-7" onSubmit={(e) => e.preventDefault()} aria-label={thanks ? "Gegevens van het bedankkaartje" : "Gegevens van de uitnodiging"}>
        <div>
          <label className="label" htmlFor="inv-type">
            Soort feest
          </label>
          <select id="inv-type" className="input" value={data.partyType} onChange={(e) => choosePartyType(e.target.value)}>
            <option value="">Iets anders</option>
            {parties.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {ideas.length > 0 && (
          <div>
            <p className="label flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-accent" /> Tekstideeën <span className="font-normal text-ink-muted">(tik er een aan)</span>
            </p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {ideas.map((idea) => {
                const on = idea.title === data.title && idea.intro === data.intro;
                return (
                  <button
                    key={`${idea.intro}|${idea.title}`}
                    type="button"
                    aria-pressed={on}
                    onClick={() => applyIdea(idea)}
                    className={`w-44 shrink-0 rounded-xl border p-2.5 text-left transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`}
                  >
                    <span className="block truncate text-[11px] uppercase tracking-wider text-ink-muted">
                      {idea.sticker} {idea.intro}
                    </span>
                    <span className="mt-0.5 block truncate font-display text-base font-semibold">{idea.title}</span>
                    <span className="block truncate text-xs text-ink-soft">{idea.dresscode ? `Dresscode: ${idea.dresscode}` : idea.note}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <Field id="inv-title" label="Titel" value={data.title} onChange={(v) => set("title", v)} placeholder="Lisa wordt 30!" max={60} />

        {!thanks && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <label className="label" htmlFor="inv-date">
                  Datum
                </label>
                <input id="inv-date" type="date" className="input" value={data.date} onChange={(e) => set("date", e.target.value)} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="label" htmlFor="inv-time">
                  Hoe laat?
                </label>
                <input id="inv-time" type="time" className="input" value={data.time} onChange={(e) => set("time", e.target.value)} />
              </div>
            </div>
            <Field id="inv-place" label="Plaats" value={data.location} onChange={(v) => set("location", v)} placeholder="Dorpsstraat 12, Utrecht" max={80} />
          </>
        )}
        {thanks && (
          <div>
            <label className="label" htmlFor="inv-note">
              Bericht
            </label>
            <textarea id="inv-note" className="input min-h-20" value={data.note} maxLength={160} onChange={(e) => set("note", e.target.value)} placeholder="Bedankt dat je erbij was!" />
          </div>
        )}

        <fieldset className="min-w-0">
          <legend className="label">Ontwerp</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DESIGNS.map((d) => {
              const on = d.id === design;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("design", d.id)}
                  className={`relative rounded-xl border p-2.5 text-left text-sm transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`}
                >
                  {d.luxe && (
                    <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#141217] px-1.5 py-0.5 text-[10px] font-semibold text-[#E9C46A]">
                      <Sparkles className="h-2.5 w-2.5" /> Luxe
                    </span>
                  )}
                  <span className="block font-semibold">{d.name}</span>
                  <span className="block text-xs text-ink-muted">{d.hint}</span>
                </button>
              );
            })}
          </div>
          {design === "foto" && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="btn btn-secondary btn-sm cursor-pointer">
                <ImagePlus className="h-4 w-4" /> {ownPhoto ? "Andere foto kiezen" : "Eigen foto kiezen"}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              {ownPhoto && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOwnPhoto(null)}>
                  <X className="h-3.5 w-3.5" /> Sfeerfoto gebruiken
                </button>
              )}
              <span className="w-full text-xs text-ink-muted">Je foto blijft op je eigen telefoon; we slaan hem niet op.</span>
            </div>
          )}
        </fieldset>

        {!fixedColors && (
          <fieldset className="min-w-0">
            <legend className="label">Kleuren en sfeer</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {visibleStyles.map((s) => {
                const on = s.id === data.styleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set("styleId", s.id)}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-2 text-left text-xs font-medium transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`}
                  >
                    <span className="flex w-full overflow-hidden rounded-md">
                      {s.palette.map((c) => (
                        <span key={c} className="h-4 flex-1" style={{ background: c }} />
                      ))}
                    </span>
                    {s.name}
                  </button>
                );
              })}
            </div>
            {!showAllStyles && visibleStyles.length < STYLES.length && (
              <button type="button" className="mt-2 text-sm font-medium text-accent hover:underline" onClick={() => setShowAllStyles(true)}>
                Toon alle {STYLES.length} stijlen
              </button>
            )}
          </fieldset>
        )}

        <fieldset className="min-w-0">
          <legend className="label">Plaatje bovenaan</legend>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            <button
              type="button"
              aria-pressed={!data.sticker}
              onClick={() => set("sticker", "")}
              className={`h-10 shrink-0 rounded-xl border px-3 text-xs font-medium ${!data.sticker ? "border-accent bg-accent-soft/50" : "border-sand-200 bg-white"}`}
            >
              Geen
            </button>
            {STICKERS.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={data.sticker === e}
                aria-label={`Plaatje ${e}`}
                onClick={() => set("sticker", e)}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-xl ${data.sticker === e ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white"}`}
              >
                {e}
              </button>
            ))}
          </div>
        </fieldset>

        {!thanks && (
          <div className="rounded-2xl border border-sand-200 bg-sand-50 p-3">
            {data.rsvpUrl && data.rsvpId ? (
              <>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <UserCheck className="h-4 w-4 text-sage" /> Aanmelden staat aan
                </p>
                <p className="mt-1 text-xs text-ink-soft">De aanmeldlink gaat mee in de tekst bij WhatsApp en delen.</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link href={`/wenslijst/${data.rsvpId}`} className="text-sm font-medium text-accent hover:underline">
                    Bekijk wie er komen →
                  </Link>
                  <button type="button" className="text-xs text-ink-muted underline" onClick={() => setData((d) => ({ ...d, rsvpId: undefined, rsvpUrl: undefined }))}>
                    Uitzetten
                  </button>
                </div>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-secondary w-full" onClick={startRsvp} disabled={rsvpBusy}>
                  {rsvpBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />} Laat gasten aanmelden
                </button>
                <p className="mt-1.5 text-xs text-ink-muted">Gasten tikken op &ldquo;Ik kom&rdquo; of &ldquo;Ik kan niet&rdquo;. Jij ziet meteen hoeveel mensen er komen.</p>
                {rsvpError && (
                  <p role="alert" className="mt-1 text-xs text-red-700">
                    {rsvpError}
                  </p>
                )}
              </>
            )}
          </div>
        )}

        <details className="group rounded-2xl border border-sand-200 p-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">
            Meer opties
            <span className="flex items-center gap-1 text-xs font-normal text-ink-muted">
              {thanks ? "openingszin, namens" : "eindtijd, dresscode, programma, namens, wenslijst"}
              <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
            </span>
          </summary>
          <div className="mt-4 space-y-4">
            <Field id="inv-intro" label="Openingszin" value={data.intro} onChange={(v) => set("intro", v)} placeholder="Je bent uitgenodigd!" max={60} />
            {!thanks && (
              <>
                <div>
                  <label className="label" htmlFor="inv-end">
                    Eindtijd <span className="font-normal text-ink-muted">(optioneel)</span>
                  </label>
                  <input id="inv-end" type="time" className="input" value={data.endTime} onChange={(e) => set("endTime", e.target.value)} />
                </div>
                <Field id="inv-dress" label="Dresscode" value={data.dresscode ?? ""} onChange={(v) => set("dresscode", v)} placeholder="Wit · Glitter & glamour · Foute kersttrui" max={40} optional />
                <Field id="inv-program" label="Programma" value={data.program ?? ""} onChange={(v) => set("program", v)} placeholder="19.00 borrel · 20.00 diner · 22.00 feest" max={80} optional />
                <Field id="inv-note" label="Extra regel" value={data.note} onChange={(v) => set("note", v)} placeholder="Laat je even weten of je komt?" max={90} optional />
              </>
            )}
            <Field id="inv-host" label="Namens" value={data.host} onChange={(v) => set("host", v)} placeholder="Lisa en Mark" max={40} optional />
            {!thanks && (
              <div>
                <Field id="inv-wish" label="Link naar wenslijst of meeneemlijst" value={data.wishlistUrl ?? ""} onChange={(v) => set("wishlistUrl", v)} placeholder="https://…/cadeaulijst/…" max={200} optional />
                <p className="mt-1 text-xs text-ink-muted">
                  Gaat mee in de tekst bij WhatsApp. Nog geen wenslijst?{" "}
                  <a href="/wenslijst" className="underline">
                    Maak er een
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        </details>

        <a href="#kaart" className="btn btn-primary w-full lg:hidden">
          Klaar? Bekijk en deel je {thanks ? "kaartje" : "uitnodiging"} ↑
        </a>
      </form>
      <div className="min-w-0 space-y-3 lg:hidden">
        <PrintAndTip thanks={thanks} partyType={data.partyType} kind={kind} />
      </div>
    </div>
  );
}

function PrintAndTip({ thanks, partyType, kind }: { thanks: boolean; partyType: string; kind: CardKind }) {
  return (
    <>
      <a
        className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-white p-3 text-sm transition hover:border-accent"
        href={shopHomeUrl(KAARTJE2GO)}
        target="_blank"
        rel="noopener noreferrer sponsored nofollow"
      >
        <Printer className="h-5 w-5 shrink-0 text-accent" />
        <span>
          <span className="block font-semibold">Laat je {thanks ? "bedankkaartje" : "uitnodiging"} drukken bij Kaartje2go</span>
          <span className="block text-xs text-ink-soft">Liever een echte kaart op de mat? Bekijk de gedrukte kaarten van Kaartje2go.</span>
        </span>
      </a>
      <p className="text-xs leading-relaxed text-ink-muted">
        Tip: download de afbeelding en stuur hem mee in je groepsapp. Via WhatsApp gaat alleen de tekst mee, met een link naar{" "}
        <a href={referralUrl(partyType, kind)} className="underline hover:text-accent">
          DeFeestplanners.nl
        </a>
        .
      </p>
      {partyType && !thanks && (
        <Link href={`/feesten/${partyType}`} className="inline-block text-sm font-medium text-accent hover:underline">
          Nu je feest ook plannen? Bekijk de checklist →
        </Link>
      )}
    </>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  max,
  optional,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  max?: number;
  optional?: boolean;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label} {optional && <span className="font-normal text-ink-muted">(optioneel)</span>}
      </label>
      <input id={id} className="input" value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
