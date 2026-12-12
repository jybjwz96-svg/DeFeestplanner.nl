import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth";
import { getProfile, EMPTY_PROFILE } from "@/lib/db/social";
import { listPartyTypes } from "@/lib/db/catalog";
import { AccountHeader } from "@/components/account/AccountNav";
import { ProfileEditor } from "@/components/account/ProfileEditor";

export const metadata: Metadata = { title: "Mijn profiel", robots: { index: false } };

export default async function ProfielPage() {
  const account = await currentAccount();
  if (!account) redirect("/inloggen?terug=/account/profiel");
  const [profile, parties] = await Promise.all([getProfile(account.id).catch(() => ({ ...EMPTY_PROFILE })), listPartyTypes()]);
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn profiel" intro="Alles is vrijwillig. Alleen je vrienden op De Feestplanners zien je profiel, en jij kiest wat ze zien." />
      <div className="mt-6">
        <ProfileEditor initial={profile} googleName={account.name} partyNames={parties.map((p) => p.name)} />
      </div>
    </div>
  );
}
