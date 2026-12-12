import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowLeft } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { listPeople } from "@/lib/db/account";
import { listPartyTypes } from "@/lib/db/catalog";
import { PeopleManager } from "@/components/account/PeopleManager";

export const metadata: Metadata = { title: "Mijn mensen: verjaardagen en cadeau-ideeën", robots: { index: false } };

export default async function MensenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/mensen");
  const [people, parties] = await Promise.all([listPeople(id), listPartyTypes()]);
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Mijn account
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">Mijn mensen</h1>
      <p className="mt-2 text-ink-soft">Je verjaardagskalender en cadeau-geheugen. Alleen jij ziet dit.</p>
      <div className="mt-6">
        <PeopleManager initial={people} partySlugs={parties.map((p) => p.slug)} />
      </div>
    </div>
  );
}
