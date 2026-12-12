import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowLeft, Lock } from "lucide-react";
import { currentAccount, googleEnabled } from "@/lib/auth";
import { getPlan, getPlanAccess } from "@/lib/db/plans";
import { listFriendIds, listMemberIds, listMessages, personCards, type PersonCard } from "@/lib/db/social";
import { planRole } from "@/lib/planRole";
import { LoginBox } from "@/components/account/LoginBox";
import { NotRequiredNote } from "@/components/account/AccountPerks";
import { MembersManager } from "@/components/account/MembersManager";
import { ChatRoom } from "@/components/account/ChatRoom";

export const metadata: Metadata = { title: "Samen plannen en chat", robots: { index: false } };

/** Samen plannen: wie plant er mee + chat. Alleen voor de organisator en mede-planners (met account). */
export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const detail = await getPlan(id);
  if (!detail) notFound();
  const account = await currentAccount();
  const back = (
    <Link href={`/planning/${id}`} className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
      <ArrowLeft className="h-4 w-4" /> Terug naar {detail.plan.name}
    </Link>
  );

  if (!account) {
    return (
      <div className="container-page max-w-3xl pt-8 pb-12">
        {back}
        <h1 className="mt-3 text-3xl font-semibold">💬 Samen plannen</h1>
        <p className="mt-2 text-ink-soft">Plan een feest samen met vrienden en chat erover, alles op één plek. Hiervoor is een gratis account nodig.</p>
        <NotRequiredNote className="mt-4" />
        <div className="card mt-5 p-5">
          <LoginBox back={`/planning/${id}/chat`} enabled={googleEnabled()} />
        </div>
      </div>
    );
  }

  const role = await planRole(id, account.id);
  if (!role) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-ink-muted" />
          <h1 className="mt-4 text-2xl font-semibold">Je plant dit feest niet mee</h1>
          <p className="mt-2 text-ink-soft">Vraag de organisator om je als vriend toe te voegen aan dit feest.</p>
          <Link href="/account/feesten" className="btn btn-primary mt-6">
            Naar mijn feesten
          </Link>
        </div>
      </div>
    );
  }

  const [memberIds, access] = await Promise.all([listMemberIds(id).catch(() => [] as string[]), getPlanAccess(id)]);
  const ownerId = access?.ownerId ?? account.id;
  const [people, friends, messages] = await Promise.all([
    personCards([ownerId, ...memberIds]).catch(() => [] as PersonCard[]),
    role === "eigenaar" ? listFriendIds(account.id).then(personCards).catch(() => [] as PersonCard[]) : Promise.resolve([] as PersonCard[]),
    listMessages(id).catch(() => []),
  ]);
  const owner = people.find((p) => p.id === ownerId) ?? { id: ownerId, name: "Organisator", avatar: "", city: null, birthDay: null, birthMonth: null, about: "", favoriteParty: "" };
  const members = people.filter((p) => p.id !== ownerId);

  return (
    <div className="container-page max-w-5xl pt-8 pb-12">
      {back}
      <h1 className="mt-3 text-3xl font-semibold">💬 Samen plannen</h1>
      <p className="mt-1 text-ink-soft">{detail.plan.name}</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_20rem] lg:items-start">
        <ChatRoom planId={id} me={account.id} people={people.map(({ id, name, avatar }) => ({ id, name, avatar }))} initial={messages} />
        <MembersManager planId={id} role={role} me={account.id} owner={owner} members={members} friends={friends} />
      </div>
      <p className="mt-4 text-xs text-ink-muted">Alleen de organisator en mede-planners zien deze chat. Berichten blijven bewaard zolang het feest bestaat; je kunt je eigen berichten altijd verwijderen.</p>
    </div>
  );
}
