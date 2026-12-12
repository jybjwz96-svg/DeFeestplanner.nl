import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/SmartLink";
import { getAccountId, googleEnabled } from "@/lib/auth";
import { accountIdByFriendToken, areFriends, personCards } from "@/lib/db/social";
import { LoginBox } from "@/components/account/LoginBox";
import { NotRequiredNote } from "@/components/account/AccountPerks";
import { AcceptFriendButton } from "@/components/account/AcceptFriendButton";

export const metadata: Metadata = { title: "Vriendschapsverzoek", robots: { index: false, follow: false } };

/** Uitnodiging om vrienden te worden (persoonlijke link van een andere gebruiker). */
export default async function VriendPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const owner = await accountIdByFriendToken(token).catch(() => null);
  if (!owner) notFound();
  const [card] = await personCards([owner]).catch(() => []);
  if (!card) notFound();
  const me = await getAccountId();
  const self = me === owner;
  const already = !!me && !self && (await areFriends(me, owner).catch(() => false));

  return (
    <div className="container-page max-w-lg py-12">
      <div className="card p-6 text-center sm:p-8">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-accent-soft to-sage-soft text-4xl">{card.avatar || "🙂"}</div>
        <h1 className="mt-4 text-2xl font-semibold">{self ? "Dit is jouw uitnodiging" : `${card.name} wil vrienden worden`}</h1>
        {!self && card.about && <p className="mt-2 text-sm italic text-ink-soft">&ldquo;{card.about}&rdquo;</p>}
        <p className="mt-3 text-ink-soft">Als vrienden kunnen jullie samen een feest plannen en per feest met elkaar chatten. Je e-mailadres blijft privé.</p>

        <div className="mt-6">
          {self ? (
            <p className="text-sm text-ink-soft">Stuur deze link naar een vriend. Als die op de knop tikt, zijn jullie vrienden.</p>
          ) : already ? (
            <div>
              <p className="font-semibold text-sage">Jullie zijn al vrienden 🎉</p>
              <Link href="/account/mensen#vrienden" className="btn btn-secondary mt-3">
                Naar mijn vrienden
              </Link>
            </div>
          ) : me ? (
            <AcceptFriendButton token={token} name={card.name} />
          ) : (
            <div className="text-left">
              <p className="mb-3 text-center text-sm text-ink-soft">Log eerst in met een gratis account. Daarna kom je hier terug.</p>
              <LoginBox back={`/vriend/${token}`} enabled={googleEnabled()} />
              <NotRequiredNote className="mt-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
