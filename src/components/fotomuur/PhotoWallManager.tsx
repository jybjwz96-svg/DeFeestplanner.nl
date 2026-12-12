"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Copy, Download, Loader2, Pause, Play, Printer, RefreshCw, Share2, Trash2, X } from "lucide-react";
import { makeZip } from "@/lib/zip";
import { MAX_PHOTOS_PER_PARTY, PHOTO_KEEP_DAYS } from "@/lib/photoRules";

export interface AlbumPhoto {
  id: string;
  url: string;
  downloadUrl: string;
  guestName: string;
  createdAt: string;
  daysLeft: number;
}

/**
 * Fotomuur voor de (ingelogde) organisator: QR-code delen of printen, album bekijken,
 * foto's downloaden of verwijderen, uploaden pauzeren.
 */
export function PhotoWallManager(props: {
  planId: string;
  planName: string;
  wall: { open: boolean; uploadUrl: string; qrSvg: string } | null;
  photos: AlbumPhoto[];
}) {
  const { planId, planName, wall } = props;
  const router = useRouter();
  const [photos, setPhotos] = useState(props.photos);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [view, setView] = useState<AlbumPhoto | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);

  async function call(method: string, body?: unknown, what = "x") {
    setBusy(what);
    setMsg("");
    const r = await fetch(`/api/plans/${planId}/fotomuur`, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    setBusy(null);
    if (!r?.ok) {
      const d = r ? await r.json().catch(() => ({})) : {};
      setMsg(d.error ?? "Dat lukte niet. Probeer het opnieuw.");
      return false;
    }
    router.refresh();
    return true;
  }

  async function removePhoto(p: AlbumPhoto) {
    setPhotos((l) => l.filter((x) => x.id !== p.id));
    setView(null);
    const r = await fetch(`/api/plans/${planId}/fotomuur/${p.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) {
      setPhotos((l) => [p, ...l]);
      setMsg("Verwijderen lukte niet.");
    }
  }

  async function downloadAll() {
    setBusy("zip");
    setMsg("");
    try {
      const entries = [];
      let i = 0;
      for (const p of photos) {
        const r = await fetch(p.url);
        if (!r.ok) throw new Error("foto");
        i++;
        const who = p.guestName ? `-${p.guestName.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-")}` : "";
        entries.push({ name: `foto-${String(i).padStart(3, "0")}${who}.jpg`, data: new Uint8Array(await r.arrayBuffer()), date: new Date(p.createdAt) });
        setMsg(`Foto's ophalen: ${i} van ${photos.length}...`);
      }
      const blob = new Blob([makeZip(entries) as BlobPart], { type: "application/zip" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fotos-${planName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "feest"}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      setMsg(`Klaar: ${entries.length} foto's gedownload.`);
    } catch {
      setMsg("Alles in één keer downloaden lukte niet. Open een foto en download hem los.");
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    if (!wall) return;
    try {
      await navigator.clipboard.writeText(wall.uploadUrl);
      setMsg("Link gekopieerd.");
    } catch {
      setMsg(wall.uploadUrl);
    }
  }

  if (!wall) {
    return (
      <div className="card p-6 sm:p-8">
        <div className="mx-auto max-w-xl text-center">
          <Camera className="mx-auto h-10 w-10 text-accent" />
          <h2 className="mt-3 text-2xl font-semibold">Maak je fotomuur</h2>
          <p className="mt-2 text-ink-soft">
            Je krijgt een QR-code en een link. Gasten scannen de code op het feest en sturen hun foto&apos;s, zonder app of account. Alleen jij ziet de foto&apos;s.
          </p>
          <ul className="mx-auto mt-4 max-w-sm space-y-1 text-left text-sm text-ink-soft">
            <li>✓ Max. {MAX_PHOTOS_PER_PARTY} foto&apos;s per feest</li>
            <li>✓ Foto&apos;s blijven {PHOTO_KEEP_DAYS} dagen bewaard, download ze op tijd</li>
            <li>✓ Niet openbaar: gasten zien elkaars foto&apos;s niet</li>
          </ul>
          <button type="button" onClick={() => call("POST", undefined, "maak")} disabled={!!busy} className="btn btn-primary mt-5">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />} Maak QR-code
          </button>
          {msg && <p className="mt-3 text-sm text-accent-dark">{msg}</p>}
        </div>
      </div>
    );
  }

  const share = `📸 Deel je foto's van ${planName}! Tik op de link, kies je foto's en klaar. Geen app nodig. ${wall.uploadUrl}`;

  return (
    <div className="space-y-5">
      <section className="card grid gap-5 p-5 sm:grid-cols-[12rem_1fr] sm:p-6">
        <div className="print-qr mx-auto w-48 sm:w-full">
          <div className="rounded-2xl border border-sand-200 bg-white p-3" dangerouslySetInnerHTML={{ __html: wall.qrSvg }} aria-label="QR-code voor de fotomuur" role="img" />
          <p className="mt-2 hidden text-center text-lg font-semibold print:block">📸 Scan en deel je foto&apos;s!</p>
          <p className="hidden text-center text-sm print:block">{planName}</p>
        </div>
        <div className="no-print min-w-0">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Laat gasten deze code scannen</h2>
          <p className="mt-1 text-sm text-ink-soft">Zet hem op tafel, de muur of in de groepsapp. Gasten hoeven niets te installeren.</p>
          <p className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${wall.open ? "bg-sage-soft text-sage" : "bg-sand-100 text-ink-soft"}`}>
            {wall.open ? "Uploaden staat aan" : "Uploaden staat op pauze"} · {photos.length}/{MAX_PHOTOS_PER_PARTY} foto&apos;s
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer" className="btn btn-sm bg-[#128C7E] text-white hover:bg-[#0e6f64]">
              <Share2 className="h-4 w-4" /> WhatsApp
            </a>
            <button type="button" onClick={copy} className="btn btn-secondary btn-sm">
              <Copy className="h-4 w-4" /> Kopieer link
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-secondary btn-sm">
              <Printer className="h-4 w-4" /> Print QR-kaart
            </button>
            <button type="button" onClick={() => call("PATCH", { open: !wall.open }, "pauze")} disabled={!!busy} className="btn btn-ghost btn-sm">
              {wall.open ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {wall.open ? "Pauzeer" : "Hervat"}
            </button>
          </div>
          <details className="mt-3 text-xs text-ink-muted">
            <summary className="cursor-pointer">Meer opties</summary>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => call("PATCH", { renew: true }, "nieuw")} className="btn btn-ghost btn-sm">
                <RefreshCw className="h-4 w-4" /> Nieuwe link (oude code werkt niet meer)
              </button>
              {!confirmAll ? (
                <button type="button" onClick={() => setConfirmAll(true)} className="btn btn-ghost btn-sm text-danger">
                  <Trash2 className="h-4 w-4" /> Fotomuur en alle foto&apos;s verwijderen
                </button>
              ) : (
                <span className="flex items-center gap-2">
                  <button type="button" onClick={() => call("DELETE", undefined, "weg")} className="btn btn-sm bg-danger text-white">
                    Ja, alles weg
                  </button>
                  <button type="button" onClick={() => setConfirmAll(false)} className="btn btn-ghost btn-sm">
                    Nee
                  </button>
                </span>
              )}
            </div>
          </details>
        </div>
      </section>

      {msg && (
        <p role="status" className="no-print break-all rounded-xl bg-sand-100 px-3 py-2 text-sm">
          {msg}
        </p>
      )}

      <section className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Album ({photos.length})</h2>
          {photos.length > 0 && (
            <button type="button" onClick={downloadAll} disabled={!!busy} className="btn btn-primary btn-sm">
              {busy === "zip" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Alles downloaden
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-ink-muted">Foto&apos;s worden {PHOTO_KEEP_DAYS} dagen na het uploaden automatisch verwijderd. Download ze dus op tijd.</p>
        {photos.length ? (
          <ul className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
            {photos.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setView(p)} className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-sand-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.guestName ? `Foto van ${p.guestName}` : "Foto van een gast"} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                  {p.daysLeft <= 5 && <span className="absolute left-1 top-1 rounded-full bg-accent px-1.5 text-[10px] font-semibold text-white">nog {p.daysLeft}d</span>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">Nog geen foto&apos;s. Zodra gasten iets sturen, zie je het hier.</p>
        )}
      </section>

      {view && (
        <div role="dialog" aria-modal="true" aria-label="Foto bekijken" className="no-print fixed inset-0 z-50 flex flex-col bg-black/90 p-3" onClick={() => setView(null)}>
          <div className="flex items-center justify-between gap-2 text-sm text-white" onClick={(e) => e.stopPropagation()}>
            <span className="truncate">
              {view.guestName || "Gast"} · nog {view.daysLeft} {view.daysLeft === 1 ? "dag" : "dagen"} bewaard
            </span>
            <span className="flex gap-1">
              <a href={view.downloadUrl} download className="btn btn-sm bg-white/15 text-white" aria-label="Download">
                <Download className="h-4 w-4" />
              </a>
              <button type="button" onClick={() => removePhoto(view)} className="btn btn-sm bg-white/15 text-white" aria-label="Verwijder foto">
                <Trash2 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setView(null)} className="btn btn-sm bg-white/15 text-white" aria-label="Sluiten">
                <X className="h-4 w-4" />
              </button>
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={view.url} alt="" className="m-auto max-h-[85dvh] max-w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
