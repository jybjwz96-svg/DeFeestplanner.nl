import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountHeader } from "@/components/account/AccountNav";
import { getAccountId } from "@/lib/auth";
import { listPeople } from "@/lib/db/account";
import { listPartyTypes } from "@/lib/db/catalog";
import { PeopleManager } from "@/components/account/PeopleManager";
import { FriendsPanel } from "@/components/account/FriendsPanel";
import { loadFriends } from "@/lib/friendsData";

export const metadata: Metadata = { title: "Mijn mensen: verjaardagen en cadeau-ideeën", robots: { index: false } };

export default async function MensenPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/mensen");
  const [people, parties, friends] = await Promise.all([listPeople(id), listPartyTypes(), loadFriends(id)]);
  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn mensen" intro="Je verjaardagskalender, cadeau-geheugen en vrienden. Je verjaardagslijst ziet alleen jij." />
      {friends && (
        <div className="mt-6">
          <FriendsPanel inviteUrl={friends.inviteUrl} friends={friends.friends} />
        </div>
      )}
      <div className="mt-6">
        <PeopleManager initial={people} partySlugs={parties.map((p) => p.slug)} />
      </div>
    </div>
  );
}
