import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/SmartLink";
import QRCode from "qrcode";
import { ArrowLeft, Lock } from "lucide-react";
import { isOwner } from "@/lib/api";
import { getAccountId, googleEnabled } from "@/lib/auth";
import { getPlan } from "@/lib/db/plans";
import { getWall, listPhotos } from "@/lib/db/account";
import { photoUrls, purgeExpiredPhotos } from "@/lib/photoStore";
import { daysLeft } from "@/lib/photoRules";
import { headers } from "next/headers";
import { abs } from "@/lib/site";
import { PhotoWallManager, type AlbumPhoto } from "@/components/fotomuur/PhotoWallManager";
import { LoginBox } from "@/components/account/LoginBox";
import { NotRequiredNote } from "@/components/account/AccountPerks";

export const metadata: Metadata = { title: "Fotomuur", robots: { index: false } };

export default async function FotosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const detail = await getPlan(id);
  if (!detail) notFound();
  const back = (
    <Link href={`/planning/${id}`} className="no-print inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
      <ArrowLeft className="h-4 w-4" /> Terug naar {detail.plan.name}
    </Link>
  );

  if (!(await isOwner(id))) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-ink-muted" />
          <h1 className="mt-4 text-2xl font-semibold">Alleen de organisator ziet de foto&apos;s</h1>
          <p className="mt-2 text-ink-soft">Is dit jouw feest? Log in met je account, dan zie je het album.</p>
          <Link href={`/inloggen?terug=/planning/${id}/fotos`} className="btn btn-primary mt-6">
            Inloggen
          </Link>
        </div>
      </div>
    );
  }

  if (!(await getAccountId())) {
    return (
      <div className="container-page max-w-3xl pt-8 pb-12">
        {back}
        <h1 className="mt-3 text-3xl font-semibold">📸 Fotomuur voor {detail.plan.name}</h1>
        <p className="mt-2 text-ink-soft">
          Gasten scannen een QR-code en sturen hun foto&apos;s, zonder app of account. Jij ziet alles in één album. Omdat het om foto&apos;s van jouw gasten gaat (soms ook kinderen), kan alleen de
          ingelogde organisator het album zien. Daarom is hiervoor een gratis account nodig.
        </p>
        <NotRequiredNote className="mt-4" />
        <div className="card mt-5 p-5">
          <LoginBox back={`/planning/${id}/fotos`} enabled={googleEnabled()} />
        </div>
      </div>
    );
  }

  await purgeExpiredPhotos().catch((e) => console.error("[fotomuur] opruimen", e));
  const wall = await getWall(id).catch(() => null);
  let photos: AlbumPhoto[] = [];
  let wallProps: { open: boolean; uploadUrl: string; qrSvg: string } | null = null;
  if (wall) {
    // Adres waarop de organisator nu is (live of testversie), zodat de QR-code daar ook werkt.
    const h = await headers();
    const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
    const uploadUrl = host ? `${host.startsWith("localhost") ? "http" : "https"}://${host}/fotomuur/${wall.token}` : abs(`/fotomuur/${wall.token}`);
    const qrSvg = await QRCode.toString(uploadUrl, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#2b2420", light: "#ffffff" } });
    wallProps = { open: wall.open, uploadUrl, qrSvg };
    const list = await listPhotos(id);
    const [urls, downloads] = await Promise.all([photoUrls(list), photoUrls(list, true)]);
    photos = list
      .filter((p) => urls[p.id])
      .map((p) => ({
        id: p.id,
        url: urls[p.id],
        downloadUrl: downloads[p.id] && downloads[p.id].startsWith("/") ? `${downloads[p.id]}?download=1` : (downloads[p.id] ?? urls[p.id]),
        guestName: p.guestName,
        createdAt: p.createdAt,
        daysLeft: daysLeft(p.createdAt),
      }));
  }

  return (
    <div className="print-qr-page container-page max-w-5xl pt-8 pb-12">
      {back}
      <h1 className="no-print mt-3 text-3xl font-semibold">📸 Fotomuur</h1>
      <p className="no-print mt-1 text-ink-soft">{detail.plan.name}</p>
      <div className="mt-5">
        <PhotoWallManager planId={id} planName={detail.plan.name} wall={wallProps} photos={photos} />
      </div>
    </div>
  );
}
