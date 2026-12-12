import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { countPhotos, getWallByToken } from "@/lib/db/account";
import { getPlan } from "@/lib/db/plans";
import { MAX_PHOTOS_PER_PARTY, PHOTO_KEEP_DAYS } from "@/lib/photoRules";
import { GuestUpload } from "@/components/fotomuur/GuestUpload";
import { PlanYourOwn } from "@/components/PlanYourOwn";

export const metadata: Metadata = { title: "Deel je foto's", robots: { index: false, follow: false } };

/** Pagina achter de QR-code: gasten sturen foto's naar de organisator. Geen account nodig. */
export default async function FotomuurGastPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const wall = await getWallByToken(token).catch(() => null);
  const plan = wall ? await getPlan(wall.planId).catch(() => null) : null;
  if (!wall || !plan) {
    return (
      <div className="container-page max-w-lg py-16 text-center">
        <h1 className="text-3xl font-semibold">Deze fotomuur bestaat niet (meer)</h1>
        <p className="mt-2 text-ink-soft">Misschien heeft de organisator een nieuwe QR-code gemaakt. Vraag om de nieuwe link.</p>
      </div>
    );
  }
  const left = Math.max(0, MAX_PHOTOS_PER_PARTY - (await countPhotos(wall.planId)));
  return (
    <div className="container-page max-w-lg pt-8 pb-12">
      <p className="eyebrow">Fotomuur</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">📸 Deel je foto&apos;s van {plan.plan.name}</h1>
      <p className="mt-2 text-ink-soft">Kies foto&apos;s uit je galerij of maak er meteen een. Geen app of account nodig.</p>
      <div className="card mt-5 p-5">
        {wall.open ? (
          <GuestUpload token={token} left={left} />
        ) : (
          <p className="text-center text-ink-soft">De organisator heeft het uploaden even op pauze gezet. Probeer het later nog eens.</p>
        )}
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Alleen de organisator ziet je foto&apos;s; andere gasten niet. We verkleinen ze en halen locatiegegevens eruit. Na {PHOTO_KEEP_DAYS} dagen worden ze automatisch verwijderd. Stuur alleen
          foto&apos;s waarvan je denkt dat iedereen erop het goed vindt.
        </span>
      </p>
      <PlanYourOwn source="fotomuur" made="Deze fotomuur is gemaakt met De Feestplanners." />
    </div>
  );
}
