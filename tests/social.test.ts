import { beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { createAccount } from "@/lib/db/account";
import { createPlan } from "@/lib/db/plans";
import {
  accountIdByFriendToken,
  addFriend,
  addMember,
  addMessage,
  areFriends,
  deleteMessage,
  friendToken,
  getProfile,
  isMember,
  listFriendIds,
  listMemberIds,
  listMessages,
  memberPlanIds,
  personCards,
  removeFriend,
  renewFriendToken,
  saveProfile,
  shownName,
  EMPTY_PROFILE,
} from "@/lib/db/social";
import { messageSchema, profileSchema } from "@/lib/accountValidation";
import { isOffSeason } from "@/lib/bolMatch";
import { shopWordFor } from "@/lib/partyShopWord";

const A = "bbbbbbbb-0000-0000-0000-00000000000a";
const B = "bbbbbbbb-0000-0000-0000-00000000000b";
const C = "bbbbbbbb-0000-0000-0000-00000000000c";

beforeAll(async () => {
  delete process.env.SUPABASE_URL;
  setDbForTests(openDatabase(":memory:"));
  await createAccount({ id: A, sub: "g-a", email: "a@x.nl", name: "Anna de Vries", newsletter: false });
  await createAccount({ id: B, sub: "g-b", email: "b@x.nl", name: "Bram Jansen", newsletter: false });
  await createAccount({ id: C, sub: "g-c", email: "c@x.nl", name: "Cas", newsletter: false });
});

const plan = (owner: string, name: string) => createPlan(owner, { partyType: null, name, description: "", date: "2027-05-01", guests: 10, location: "binnen", areaM2: null, style: "", wishes: "" }, [], []);

describe("social: Supabase-migratie", () => {
  it("is geldig en idempotent", async () => {
    const db = new PGlite();
    for (const f of fs.readdirSync("supabase/migrations").sort()) await db.exec(fs.readFileSync(`supabase/migrations/${f}`, "utf8"));
    await db.exec(fs.readFileSync("supabase/migrations/20261212000002_profiel_vrienden_chat.sql", "utf8"));
    const names = (await db.query<{ table_name: string }>("select table_name from information_schema.tables where table_schema='public'")).rows.map((x) => x.table_name);
    for (const t of ["account_profiles", "friend_invites", "account_friends", "plan_members", "plan_messages"]) expect(names).toContain(t);
  });
});

describe("social: profiel", () => {
  it("bewaart en leest het profiel; leeg = standaard", async () => {
    expect(await getProfile(A)).toEqual(EMPTY_PROFILE);
    await saveProfile(A, { ...EMPTY_PROFILE, displayName: "Anna", avatar: "🦄", city: "Utrecht", birthDay: 3, birthMonth: 4, birthYear: 1990, shareCity: false, shareBirthday: true });
    const p = await getProfile(A);
    expect(p.displayName).toBe("Anna");
    expect(p.birthYear).toBe(1990);
    await saveProfile(A, { ...p, city: "Zeist" });
    expect((await getProfile(A)).city).toBe("Zeist");
  });

  it("vrienden zien alleen wat gedeeld is (nooit e-mail of geboortejaar)", async () => {
    const [card] = await personCards([A]);
    expect(card.name).toBe("Anna");
    expect(card.city).toBeNull();
    expect([card.birthDay, card.birthMonth]).toEqual([3, 4]);
    expect(JSON.stringify(card)).not.toContain("a@x.nl");
    expect(JSON.stringify(card)).not.toContain("1990");
    const [b] = await personCards([B]);
    expect(b.name).toBe("Bram");
    expect(shownName("", "")).toBe("Feestvriend");
  });

  it("controleert de invoer", () => {
    expect(profileSchema.safeParse({ birthDay: 31, birthMonth: 2 }).success).toBe(false);
    expect(profileSchema.safeParse({ birthDay: 5, birthMonth: null }).success).toBe(false);
    expect(profileSchema.safeParse({ avatar: "💩" }).success).toBe(false);
    expect(profileSchema.parse({ displayName: " Joey " }).displayName).toBe("Joey");
    expect(messageSchema.safeParse({ text: "   " }).success).toBe(false);
    expect(messageSchema.safeParse({ text: "x".repeat(1001) }).success).toBe(false);
  });
});

describe("social: vrienden", () => {
  it("uitnodigingslink maakt vrienden aan beide kanten", async () => {
    const t = await friendToken(A);
    expect(await friendToken(A)).toBe(t);
    expect(await accountIdByFriendToken(t)).toBe(A);
    expect(await addFriend(B, A)).toBe(true);
    expect(await areFriends(A, B)).toBe(true);
    expect(await areFriends(B, A)).toBe(true);
    expect(await addFriend(A, A)).toBe(false);
    expect(await listFriendIds(A)).toEqual([B]);
  });

  it("nieuwe link maakt de oude ongeldig", async () => {
    const old = await friendToken(A);
    const neu = await renewFriendToken(A);
    expect(neu).not.toBe(old);
    expect(await accountIdByFriendToken(old)).toBeNull();
    expect(await accountIdByFriendToken("kort")).toBeNull();
  });
});

describe("social: samen plannen en chat", () => {
  it("mede-planners en chat, alleen eigen bericht verwijderen", async () => {
    const p = await plan(A, "Anna wordt 37");
    await addMember(p.id, B);
    await addMember(p.id, B);
    expect(await listMemberIds(p.id)).toEqual([B]);
    expect(await isMember(p.id, B)).toBe(true);
    expect(await isMember(p.id, C)).toBe(false);
    expect(await memberPlanIds(B)).toEqual([p.id]);

    const m1 = await addMessage(p.id, A, "Wie regelt de taart?");
    await new Promise((r) => setTimeout(r, 5));
    const m2 = await addMessage(p.id, B, "Ik!");
    expect((await listMessages(p.id)).map((m) => m.text)).toEqual(["Wie regelt de taart?", "Ik!"]);
    expect((await listMessages(p.id, m1.createdAt)).map((m) => m.id)).toEqual([m2.id]);
    expect(await deleteMessage(p.id, m2.id, A)).toBe(false);
    expect(await deleteMessage(p.id, m2.id, B)).toBe(true);
    expect(await listMessages(p.id)).toHaveLength(1);
  });

  it("vriendschap stoppen haalt ook gedeelde feesten weg", async () => {
    const p = await plan(B, "Bram zijn BBQ");
    await addMember(p.id, A);
    await removeFriend(A, B);
    expect(await areFriends(B, A)).toBe(false);
    expect(await memberPlanIds(A)).toEqual([]);
    expect(await memberPlanIds(B)).toEqual([]);
  });
});

describe("bol: geen kerstspullen bij een verjaardag", () => {
  it("filtert seizoensproducten als het feest er niet om vraagt", () => {
    expect(isOffSeason("Mini Kunstkerstboom met verlichting", "tafeldecoratie")).toBe(true);
    expect(isOffSeason("30 Stuks Kerstprikkers", "verjaardag|tafeldecoratie")).toBe(true);
    expect(isOffSeason("Mini Kunstkerstboom", "kerst|tafeldecoratie")).toBe(false);
    expect(isOffSeason("Halloween pompoen slinger", "slinger")).toBe(true);
    expect(isOffSeason("Verjaardag tafeldecoratie goud", "tafeldecoratie")).toBe(false);
    expect(shopWordFor("tafeldecoratie-set", "verjaardagsfeest")).toBe("verjaardag");
  });
});
