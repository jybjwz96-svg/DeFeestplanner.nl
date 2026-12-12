import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowLeft } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { listFavorites } from "@/lib/db/account";
import { FavoritesList } from "@/components/account/FavoritesList";

export const metadata: Metadata = { title: "Mijn favorieten", robots: { index: false } };

export default async function FavorietenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/favorieten");
  const favs = await listFavorites(id);
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Mijn account
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">Mijn favorieten</h1>
      <p className="mt-2 text-ink-soft">Alles wat je met een hartje hebt bewaard.</p>
      <div className="mt-6">
        <FavoritesList initial={favs} />
      </div>
    </div>
  );
}
