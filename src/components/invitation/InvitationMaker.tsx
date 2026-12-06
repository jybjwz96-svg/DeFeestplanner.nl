"use client";

import Link from "@/components/SmartLink";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Loader2, MessageCircle, Printer, Share2, UserCheck } from "lucide-react";
import { STYLES, unsplash } from "@/data/styles";
import { shopById, shopHomeUrl } from "@/lib/shops";

const KAARTJE2GO = shopById("kaartje2go")!;
import { defaultsFor, fileName, referralUrl, shareText, thankYouDefaults, type CardKind, type InvitationData } from "@/lib/invitation";
import { RSVP_PATH, rsvpForName } from "@/lib/wishlist";
import { CARD_H, CARD_W, DESIGNS, drawInvitation, siteFonts } from "./drawInvitation";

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
}: {
  parties: PartyOption[];
  initialParty: string;
  wishlistToken?: string;
  /** Planning waaraan de aanmeldlijst gekoppeld wordt (alleen als je de organisator bent). */
  planId?: string;
  /** "bedankt" maakt een bedankkaartje: zonder datum, plaats en wenslijst. */
  kind?: CardKind;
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
    if (design !== "foto" || !photoUrl) {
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
  }, [design, photoUrl]);

  // Tekenen
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) drawInvitation(ctx, data, style.palette, siteFonts(), design === "foto" ? photo : null);
  }, [data, style, fontsReady, design, photo]);

  const set = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => {
    if (key === "intro" || key === "title" || key === "note") setTextTouched(true);
    setData((d) => ({ ...d, [key]: value }));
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

  const download = async () => {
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
      setData((d) => ({ ...d, rsvpId: r.list.id, rsvpUrl: `${window.location.origin}${RSVP_PATH(r.list.shareToken)}` }));
    } catch (e) {
      setRsvpError(e instanceof Error ? e.message : "Dat lukte niet.");
    }
    setRsvpBusy(false);
  };

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(shareText(data))}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start">
      <form className="card space-y-6 p-5 sm:p-7" onSubmit={(e) => e.preventDefault()} aria-label={thanks ? "Gegevens van het bedankkaartje" : "Gegevens van de uitnodiging"}>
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

        <div className="grid gap-4">
          <Field id="inv-intro" label="Openingszin" value={data.intro} onChange={(v) => set("intro", v)} placeholder="Je bent uitgenodigd!" max={60} />
          <Field id="inv-title" label="Titel" value={data.title} onChange={(v) => set("title", v)} placeholder="Lisa wordt 30!" max={60} />
        </div>

        {!thanks && (
          <>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className="label" htmlFor="inv-date">
              Datum
            </label>
            <input id="inv-date" type="date" className="input" value={data.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="inv-time">
              Begintijd
            </label>
            <input id="inv-time" type="time" className="input" value={data.time} onChange={(e) => set("time", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="inv-end">
              Eindtijd <span className="font-normal text-ink-muted">(optioneel)</span>
            </label>
            <input id="inv-end" type="time" className="input" value={data.endTime} onChange={(e) => set("endTime", e.target.value)} />
          </div>
        </div>

        <Field id="inv-place" label="Plaats" value={data.location} onChange={(v) => set("location", v)} placeholder="Dorpsstraat 12, Utrecht" max={80} />
          </>
        )}
        {thanks ? (
          <div>
            <label className="label" htmlFor="inv-note">
              Bericht
            </label>
            <textarea id="inv-note" className="input min-h-20" value={data.note} maxLength={160} onChange={(e) => set("note", e.target.value)} placeholder="Bedankt dat je erbij was!" />
          </div>
        ) : (
          <Field id="inv-note" label="Extra regel" value={data.note} onChange={(v) => set("note", v)} placeholder="Dresscode: wit · Laat je even weten of je komt?" max={90} optional />
        )}
        <Field id="inv-host" label="Namens" value={data.host} onChange={(v) => set("host", v)} placeholder="Lisa en Mark" max={40} optional />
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
        {!thanks && (
        <div>
          <Field id="inv-wish" label="Link naar wenslijst of meeneemlijst" value={data.wishlistUrl ?? ""} onChange={(v) => set("wishlistUrl", v)} placeholder="https://…/cadeaulijst/…" max={200} optional />
          <p className="mt-1 text-xs text-ink-muted">
            Gaat mee in de tekst bij delen via WhatsApp of e-mail. Nog geen wenslijst?{" "}
            <a href="/wenslijst" className="underline">
              Maak er een
            </a>
            .
          </p>
        </div>
        )}
        <fieldset>
          <legend className="label">Ontwerp</legend>
          <div className="grid grid-cols-3 gap-2">
            {DESIGNS.map((d) => {
              const on = d.id === design;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("design", d.id)}
                  className={`rounded-xl border p-2.5 text-left text-sm transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`}
                >
                  <span className="block font-semibold">{d.name}</span>
                  <span className="block text-xs text-ink-muted">{d.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Kleuren en sfeer</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {visibleStyles.map((s) => {
              const on = s.id === data.styleId;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("styleId", s.id)}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition ${on ? "border-accent bg-accent-soft/50 ring-2 ring-accent/30" : "border-sand-200 bg-white hover:border-sand-400"}`}
                >
                  <span className="flex w-full overflow-hidden rounded-md">
                    {s.palette.map((c) => (
                      <span key={c} className="h-5 flex-1" style={{ background: c }} />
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

        <a href="#kaart" className="btn btn-primary w-full lg:hidden">
          Bekijk en deel je {thanks ? "kaartje" : "uitnodiging"} ↓
        </a>
      </form>

      <div id="kaart" className="scroll-mt-20 space-y-4 lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lift)]">
          <canvas
            ref={canvasRef}
            width={CARD_W}
            height={CARD_H}
            className="block h-auto w-full"
            role="img"
            aria-label={`Voorbeeld van ${thanks ? "het bedankkaartje" : "de uitnodiging"}: ${data.title}`}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={download} disabled={busy}>
            <Download className="h-4 w-4" /> Downloaden
          </button>
          {canShareFiles && (
            <button type="button" className="btn btn-secondary" onClick={share} disabled={busy}>
              <Share2 className="h-4 w-4" /> Delen
            </button>
          )}
          <a className="btn btn-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <button type="button" className="btn btn-ghost" onClick={copyText}>
            {copied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4" />} {copied ? "Gekopieerd" : "Tekst kopiëren"}
          </button>
        </div>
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
          <a href={referralUrl(data.partyType, kind)} className="underline hover:text-accent">
            DeFeestplanners.nl
          </a>
          .
        </p>
        {data.partyType && !thanks && (
          <Link href={`/feesten/${data.partyType}`} className="inline-block text-sm font-medium text-accent hover:underline">
            Nu je feest ook plannen? Bekijk de checklist →
          </Link>
        )}
      </div>
    </div>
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
