import { handle } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { getAccount, listFavorites, listPeople, listPhotos, listReviews } from "@/lib/db/account";
import { listReminders, listWishes, getPartyPage } from "@/lib/db/accountExtra";
import { getProfile, listFriendIds, listMessages, memberPlanIds, personCards } from "@/lib/db/social";
import { getPlan, listPlansForOwner } from "@/lib/db/plans";
import { getWishlist, listWishlists } from "@/lib/db/wishlists";

/** Velden die we niet in de download zetten: geheime sleutels van links (die horen niet in een bestand dat je doorstuurt). */
const SECRET_KEYS = /token|claimKey|secret|sub$/i;

function clean(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (k, v) => (k && SECRET_KEYS.test(k) ? undefined : v)));
}

/**
 * Recht op inzage en overdraagbaarheid (AVG art. 15 en 20): alles wat we bij je account bewaren,
 * als één JSON-bestand om te downloaden. Foto's zelf zitten er niet in (die download je op de fotomuur),
 * wel welke foto's er zijn en wanneer ze zijn gestuurd.
 */
export const GET = handle(async () => {
  const id = await requireAccountId();
  const [account, profile, people, favorites, reminders, wishes, friendIds, plans, lists, memberOf] = await Promise.all([
    getAccount(id),
    getProfile(id).catch(() => null),
    listPeople(id).catch(() => []),
    listFavorites(id).catch(() => []),
    listReminders(id).catch(() => []),
    listWishes(id).catch(() => []),
    listFriendIds(id).catch(() => []),
    listPlansForOwner(id).catch(() => []),
    listWishlists(id).catch(() => []),
    memberPlanIds(id).catch(() => []),
  ]);
  const friends = (await personCards(friendIds).catch(() => [])).map((f) => ({ naam: f.name }));
  const ownPlanIds = plans.map((p) => p.plan.id);
  const reviews = await listReviews(ownPlanIds).catch(() => ({}));

  const feesten = [];
  for (const id2 of ownPlanIds) {
    const [detail, page, photos] = await Promise.all([getPlan(id2), getPartyPage(id2).catch(() => null), listPhotos(id2).catch(() => [])]);
    feesten.push({
      planning: detail,
      feestpagina: page,
      fotomuur: photos.map((p) => ({ gestuurd: p.createdAt, naamGast: p.guestName || null })),
      chat: await listMessages(id2, undefined, 1000).catch(() => []),
    });
  }
  // Berichten die je zelf schreef in feesten van vrienden.
  const berichtenBijVrienden = [];
  for (const pid of memberOf.filter((p) => !ownPlanIds.includes(p))) {
    const msgs = await listMessages(pid, undefined, 1000).catch(() => []);
    berichtenBijVrienden.push(...msgs.filter((m) => m.accountId === id));
  }
  const lijsten = [];
  for (const l of lists) lijsten.push(await getWishlist(l.id));

  const data = clean({
    uitleg: "Alle gegevens die De Feestplanners bij je account bewaart. Vragen? Zie www.defeestplanners.nl/privacy.",
    gedownload: new Date().toISOString(),
    account,
    profiel: profile,
    mijnMensen: people,
    favorieten: favorites,
    herinneringen: reminders,
    verlanglijst: wishes,
    vrienden: friends,
    feesten,
    terugblikken: reviews,
    lijsten,
    berichtenBijVrienden,
  });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="mijn-gegevens-defeestplanners-${day}.json"`,
      "cache-control": "no-store",
    },
  });
});
