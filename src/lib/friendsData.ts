import "server-only";
import { headers } from "next/headers";
import { friendToken, listFriendIds, personCards, type PersonCard } from "./db/social";
import { originFrom } from "./partyLinks";
import { abs } from "./site";

/** Uitnodigingslink + vriendenlijst voor de vriendenkaart. null = tabellen nog niet aangemaakt. */
export async function loadFriends(accountId: string): Promise<{ inviteUrl: string; friends: PersonCard[] } | null> {
  try {
    const [token, ids] = await Promise.all([friendToken(accountId), listFriendIds(accountId)]);
    const origin = originFrom(await headers(), abs("/").replace(/\/$/, ""));
    return { inviteUrl: `${origin}/vriend/${token}`, friends: await personCards(ids) };
  } catch (e) {
    console.error("[vrienden] laden", e);
    return null;
  }
}
