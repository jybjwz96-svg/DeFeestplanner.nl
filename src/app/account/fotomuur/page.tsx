import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowRight, Camera, Download, Lock, QrCode, Timer } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { listPhotos, listWallsFor, photoCounts } from "@/lib/db/account";
import { loadAccountPlans } from "@/lib/accountData";
import { splitPlans } from "@/lib/accountOverview";
import { formatDate } from "@/lib/planner/tasks";
import { todayInNL } from "@/lib/today";
import { MAX_PHOTOS_PER_PARTY, PHOTO_KEEP_DAYS, daysLeft } from "@/lib/photoRules";
import { AccountHeader } from "@/components/account/AccountNav";

export const metadata: Metadata = { title: "Fotomuur", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const STEPS = [
  { icon: Camera, title: "Zet hem aan", text: "Kies hieronder je feest en tik op Fotomuur aanzetten. Je krijgt meteen een QR-code." },
  { icon: QrCode, title: "Gasten scannen", text: "Zet de code op tafel of deel de link in de groepsapp. Geen app of account nodig." },
  { icon: Download, title: "Jij hebt alles", text: "Alle foto's komen in één album dat alleen jij ziet. Download ze los of allemaal tegelijk." },
];

/** Overzicht van de fotomuur: uitleg in drie stappen en per feest een duidelijke knop. */
export default async function AccountFotomuurPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/fotomuur");
  const { plans, reviews } = await loadAccountPlans(id);
  const { upcoming, finished } = splitPlans(plans, reviews, iso(todayInNL()));
  const list = [...upcoming, ...finished.slice(0, 6)];
  const ids = list.map((p) => p.plan.id);
  const [walls, counts] = await Promise.all([listWallsFor(ids).catch(() => []), photoCounts(ids).catch(() => ({}) as Record<string, number>)]);
  const wallOf = new Map(walls.map((w) => [w.planId, w]));
  // Hoe lang de oudste foto nog blijft, per feest met foto's (zodat niemand verrast wordt)
  const oldest = new Map<string, number>();
  await Promise.all(
    ids
      .filter((pid) => (counts[pid] ?? 0) > 0)
      .map(async (pid) => {
        const photos = await listPhotos(pid).catch(() => []);
        if (photos.length) oldest.set(pid, Math.min(...photos.map((p) => daysLeft(p.createdAt))));
      }),
  );

  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="📸 Fotomuur" />

      <section className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-accent-soft via-sand-50 to-sage-soft p-5 sm:p-8">
        <h2 className="max-w-xl text-2xl font-semibold sm:text-3xl">Alle foto&apos;s van je feest op één plek</h2>
        <p className="mt-2 max-w-xl text-ink-soft">
          Iedereen maakt foto&apos;s, maar ze komen nooit bij jou terecht. Met de fotomuur wel: gasten scannen een QR-code en sturen hun foto&apos;s in een paar tikken.
        </p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white/80 p-4 shadow-sm">
              <span className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-bold text-white">{i + 1}</span>
                <s.icon className="h-5 w-5 text-accent" aria-hidden />
              </span>
              <p className="mt-2 font-semibold">{s.title}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-ink-soft">
          <li className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1">
            <Lock className="h-3.5 w-3.5" /> Alleen jij ziet de foto&apos;s
          </li>
          <li className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1">
            <Camera className="h-3.5 w-3.5" /> Max. {MAX_PHOTOS_PER_PARTY} foto&apos;s per feest
          </li>
          <li className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1">
            <Timer className="h-3.5 w-3.5" /> {PHOTO_KEEP_DAYS} dagen bewaard
          </li>
          <li className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1">Gratis</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Kies je feest</h2>
        {list.length ? (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.map(({ plan }) => {
              const wall = wallOf.get(plan.id);
              const n = counts[plan.id] ?? 0;
              const left = oldest.get(plan.id);
              return (
                <li key={plan.id} className="card flex items-center gap-3 p-4">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl ${wall ? "bg-accent-soft" : "bg-sand-100"}`} aria-hidden>
                    📸
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{plan.name}</span>
                    <span className="block text-xs text-ink-muted">{plan.date ? formatDate(plan.date, { day: "numeric", month: "long", year: "numeric" }) : "nog geen datum"}</span>
                    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${wall ? (wall.open ? "bg-sage-soft text-sage" : "bg-sand-100 text-ink-soft") : "bg-sand-100 text-ink-muted"}`}>
                      {wall ? `${wall.open ? "Aan" : "Op pauze"} · ${n}/${MAX_PHOTOS_PER_PARTY} foto's` : "Nog niet aangezet"}
                    </span>
                    {left !== undefined && left <= 7 && <span className="mt-1 block text-xs font-semibold text-accent-dark">Download op tijd: oudste foto nog {left} {left === 1 ? "dag" : "dagen"}</span>}
                  </span>
                  <Link href={`/planning/${plan.id}/fotos`} className={`btn btn-sm shrink-0 ${wall ? "btn-secondary" : "btn-primary"}`}>
                    {wall ? (n ? "Album" : "QR-code") : "Aanzetten"} <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="card mt-3 p-6 text-center">
            <p className="text-ink-soft">Je hebt nog geen feest. Plan er eerst een, dan zet je daarna met één tik de fotomuur aan.</p>
            <Link href="/feesten" className="btn btn-primary mt-4">
              Plan een feest
            </Link>
          </div>
        )}
      </section>

      <section className="mt-8 rounded-2xl bg-sand-100 p-5 text-sm text-ink-soft">
        <h2 className="font-sans text-base font-semibold tracking-normal text-ink">Goed om te weten</h2>
        <ul className="mt-2 space-y-1.5">
          <li>🖨️ Print de QR-kaart en zet hem op tafel. Gasten scannen hem met hun telefooncamera.</li>
          <li>👀 Gasten zien elkaars foto&apos;s niet. Zo blijven ook foto&apos;s van kinderen privé.</li>
          <li>⏸️ Na het feest kun je uploaden op pauze zetten of een nieuwe code maken.</li>
          <li>🗓️ Foto&apos;s worden na {PHOTO_KEEP_DAYS} dagen automatisch verwijderd. Download ze dus op tijd.</li>
        </ul>
      </section>
    </div>
  );
}
