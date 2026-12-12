import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountHeader } from "@/components/account/AccountNav";
import { getAccountId } from "@/lib/auth";
import { listFavorites } from "@/lib/db/account";
import { FavoritesList } from "@/components/account/FavoritesList";

export const metadata: Metadata = { title: "Mijn favorieten", robots: { index: false } };

export default async function FavorietenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/favorieten");
  const favs = await listFavorites(id);
  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn favorieten" intro="Alles wat je met een hartje hebt bewaard." />
      <div className="mt-6">
        <FavoritesList initial={favs} />
      </div>
    </div>
  );
}
