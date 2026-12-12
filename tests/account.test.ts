import { beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import {
  addPhoto,
  countPhotos,
  createAccount,
  createPerson,
  createWall,
  deleteWallRows,
  findAccountBySub,
  getAccount,
  getReview,
  getWall,
  getWallByToken,
  listFavorites,
  listPeople,
  photoCounts,
  photosOlderThan,
  renewWallToken,
  setFavorite,
  setNewsletter,
  setReview,
  setWallOpen,
  touchAccount,
  updatePerson,
  accountStats,
} from "@/lib/db/account";
import { createPlan, getPlan } from "@/lib/db/plans";
import { makeAccountValue, readIdToken, safeBack, verifyAccountValue } from "@/lib/auth";
import { birthdaysIcs, daysLabel, nextBirthday, planPartyHref, upcomingBirthdays, validDayMonth } from "@/lib/birthdays";
import { nextYearDate, nextYearName, repeatPlan } from "@/lib/repeatPlan";
import { crc32, makeZip } from "@/lib/zip";
import { cleanGuestName, daysLeft, isJpeg, MAX_PHOTOS_PER_PARTY, PHOTO_KEEP_DAYS } from "@/lib/photoRules";
import { personSchema, favoriteSchema } from "@/lib/accountValidation";
import type { Person } from "@/lib/db/account";

beforeAll(() => {
  delete process.env.SUPABASE_URL;
  setDbForTests(openDatabase(":memory:"));
});

const person = (p: Partial<Person>): Person => ({ id: "p1", name: "Sem", relation: "", birthDay: null, birthMonth: null, birthYear: null, notes: "", ideas: [], ...p });

describe("account: Supabase-migratie", () => {
  it("is geldig, idempotent en maakt alle tabellen aan (ook zonder storage-schema)", async () => {
    const db = new PGlite();
    for (const f of fs.readdirSync("supabase/migrations").sort()) {
      const sql = fs.readFileSync(`supabase/migrations/${f}`, "utf8");
      await db.exec(sql);
    }
    const sql = fs.readFileSync("supabase/migrations/20261212000001_account_fotomuur.sql", "utf8");
    await db.exec(sql);
    const r = await db.query<{ table_name: string }>("select table_name from information_schema.tables where table_schema='public'");
    const names = r.rows.map((x) => x.table_name);
    for (const t of ["accounts", "account_people", "account_favorites", "plan_reviews", "photo_walls", "photos"]) expect(names).toContain(t);
    // Bestaande tabellen blijven bestaan
    for (const t of ["plans", "wishlists", "plan_budgets"]) expect(names).toContain(t);
  });
});

describe("account: inlog-cookie en Google", () => {
  const id = "11111111-2222-3333-4444-555555555555";
  it("ondertekent en controleert de inlog-cookie", () => {
    const v = makeAccountValue(id, Date.now(), "geheim-123");
    expect(verifyAccountValue(v, Date.now(), "geheim-123")).toBe(id);
    expect(verifyAccountValue(v, Date.now(), "ander-geheim")).toBeNull();
    expect(verifyAccountValue(v.replace(id, "99999999-2222-3333-4444-555555555555"), Date.now(), "geheim-123")).toBeNull();
    expect(verifyAccountValue(v, Date.now() + 91 * 86400_000, "geheim-123")).toBeNull();
    expect(verifyAccountValue(undefined, Date.now(), "geheim-123")).toBeNull();
  });
  it("stuurt alleen terug naar eigen pagina's", () => {
    expect(safeBack("/planning/abc")).toBe("/planning/abc");
    expect(safeBack("https://evil.com")).toBe("/account");
    expect(safeBack("//evil.com")).toBe("/account");
    expect(safeBack("/\\evil.com")).toBe("/account");
    expect(safeBack(null)).toBe("/account");
  });
  it("leest het id_token van Google en controleert afzender en ontvanger", () => {
    const tok = (p: object) => `x.${Buffer.from(JSON.stringify(p)).toString("base64url")}.y`;
    const exp = Math.floor(Date.now() / 1000) + 600;
    const ok = readIdToken(tok({ iss: "https://accounts.google.com", aud: "client-1", exp, sub: "123", email: "a@b.nl", email_verified: true, given_name: "Joey" }), "client-1");
    expect(ok).toEqual({ sub: "123", email: "a@b.nl", name: "Joey" });
    expect(readIdToken(tok({ iss: "https://evil.com", aud: "client-1", exp, sub: "1" }), "client-1")).toBeNull();
    expect(readIdToken(tok({ iss: "accounts.google.com", aud: "ander", exp, sub: "1" }), "client-1")).toBeNull();
    expect(readIdToken(tok({ iss: "accounts.google.com", aud: "client-1", exp: 1, sub: "1" }), "client-1")).toBeNull();
    expect(readIdToken("rommel", "client-1")).toBeNull();
  });
});

describe("account: opslag", () => {
  it("maakt een account, nieuwsbrief alleen met vinkje", async () => {
    const a = await createAccount({ id: "aaaaaaaa-0000-0000-0000-000000000001", sub: "g-1", email: "x@y.nl", name: "Joey", newsletter: false });
    expect(a.newsletter).toBe(false);
    expect((await findAccountBySub("g-1"))?.id).toBe(a.id);
    await touchAccount(a.id, { email: "x@y.nl", name: "Joey", newsletterOptIn: false });
    expect((await getAccount(a.id))?.newsletter).toBe(false);
    await touchAccount(a.id, { email: "x@y.nl", name: "Joey", newsletterOptIn: true });
    expect((await getAccount(a.id))?.newsletter).toBe(true);
    expect((await accountStats()).newsletter.map((n) => n.email)).toContain("x@y.nl");
    await setNewsletter(a.id, false);
    expect((await accountStats()).newsletter).toHaveLength(0);
  });

  it("bewaart mensen met cadeau-geheugen, alleen voor het eigen account", async () => {
    const acc = "aaaaaaaa-0000-0000-0000-000000000001";
    const p = await createPerson(acc, { name: "Sem", relation: "Kind", birthDay: 3, birthMonth: 4, birthYear: 2020, notes: "maat 116", ideas: [{ id: "i1", text: "LEGO", givenYear: null }] });
    expect((await listPeople(acc))[0]).toMatchObject({ name: "Sem", birthMonth: 4, ideas: [{ text: "LEGO" }] });
    expect(await updatePerson("bbbbbbbb-0000-0000-0000-000000000009", p.id, { ...p, name: "Hack" })).toBe(false);
    expect(await updatePerson(acc, p.id, { ...p, ideas: [{ id: "i1", text: "LEGO", givenYear: 2026 }] })).toBe(true);
    expect((await listPeople(acc))[0].ideas[0].givenYear).toBe(2026);
  });

  it("zet favorieten aan en uit", async () => {
    const acc = "aaaaaaaa-0000-0000-0000-000000000001";
    await setFavorite(acc, { path: "/feesten/kinderfeest", title: "Kinderfeest", kind: "Feest" }, true);
    await setFavorite(acc, { path: "/feesten/kinderfeest", title: "Kinderfeest", kind: "Feest" }, true);
    expect(await listFavorites(acc)).toHaveLength(1);
    await setFavorite(acc, { path: "/feesten/kinderfeest", title: "Kinderfeest", kind: "Feest" }, false);
    expect(await listFavorites(acc)).toHaveLength(0);
  });

  it("fotomuur: link, pauze, nieuwe link, tellen, oude foto's vinden en weghalen", async () => {
    const plan = await createPlan("aaaaaaaa-0000-0000-0000-000000000001", { partyType: null, name: "Sem wordt 6", description: "", date: "2027-04-03", guests: 10, location: "binnen", areaM2: null, style: "", wishes: "" }, [], []);
    const w = await createWall(plan.id);
    expect((await createWall(plan.id)).token).toBe(w.token);
    expect((await getWallByToken(w.token))?.planId).toBe(plan.id);
    await setWallOpen(plan.id, false);
    expect((await getWall(plan.id))?.open).toBe(false);
    const t2 = await renewWallToken(plan.id);
    expect(await getWallByToken(w.token)).toBeNull();
    expect((await getWallByToken(t2))?.planId).toBe(plan.id);
    await addPhoto({ id: "cccccccc-0000-0000-0000-000000000001", planId: plan.id, path: `${plan.id}/a.jpg`, guestName: "Oma", bytes: 100, width: 10, height: 10 });
    await addPhoto({ id: "cccccccc-0000-0000-0000-000000000002", planId: plan.id, path: `${plan.id}/b.jpg`, guestName: "", bytes: 100, width: 10, height: 10 });
    expect(await countPhotos(plan.id)).toBe(2);
    expect((await photoCounts([plan.id]))[plan.id]).toBe(2);
    expect(await photosOlderThan(new Date(Date.now() - 86400_000).toISOString())).toHaveLength(0);
    expect(await photosOlderThan(new Date(Date.now() + 1000).toISOString())).toHaveLength(2);
    const paths = await deleteWallRows(plan.id);
    expect(paths).toHaveLength(2);
    expect(await countPhotos(plan.id)).toBe(0);
    expect(await getWall(plan.id)).toBeNull();
  });

  it("terugblik en feest herhalen", async () => {
    const plan = await createPlan(
      "aaaaaaaa-0000-0000-0000-000000000001",
      { partyType: "kinderfeest", name: "Sem wordt 6", description: "", date: "2026-04-03", guests: 12, location: "binnen", areaM2: null, style: "", wishes: "Dino's" },
      [
        { articleSlug: null, name: "Ballonnen", category: "decoratie", qty: 20, qtyManual: false, unit: "stuk", status: "besteld", done: true, priority: "essentieel", note: "", source: "voorstel" },
        { articleSlug: null, name: "Slinger", category: "decoratie", qty: 1, qtyManual: false, unit: "stuk", status: "in_bezit", done: true, priority: "essentieel", note: "", source: "voorstel" },
      ],
      [{ phase: "voorbereiding", offsetDays: -14, title: "Uitnodigingen sturen", description: "" }],
    );
    await setReview(plan.id, { rating: 8, good: "Taart", better: "Meer stoelen" });
    const review = await getReview(plan.id);
    expect(review).toEqual({ rating: 8, good: "Taart", better: "Meer stoelen" });
    const detail = (await getPlan(plan.id))!;
    const r = repeatPlan(detail, review);
    expect(r.input.name).toBe("Sem wordt 7");
    expect(r.input.date).toBe("2027-04-03");
    expect(r.input.wishes).toBe("Tips van vorige keer: Meer stoelen\n\nDino's");
    expect(r.lines.find((l) => l.name === "Ballonnen")).toMatchObject({ status: "kopen", done: false });
    expect(r.lines.find((l) => l.name === "Slinger")).toMatchObject({ status: "in_bezit", done: true });
    expect(r.tasks).toHaveLength(1);
  });
});

describe("account: verjaardagen", () => {
  const today = new Date(2026, 11, 12); // 12 december 2026
  it("rekent de volgende verjaardag en leeftijd uit", () => {
    const b = nextBirthday(person({ birthDay: 3, birthMonth: 4, birthYear: 2020 }), today)!;
    expect(b.date).toBe("2027-04-03");
    expect(b.turns).toBe(7);
    expect(nextBirthday(person({ birthDay: 12, birthMonth: 12 }), today)!.daysAway).toBe(0);
    expect(nextBirthday(person({}), today)).toBeNull();
    expect(nextBirthday(person({ birthDay: 29, birthMonth: 2 }), today)!.date).toBe("2027-02-28");
  });
  it("sorteert op wie het eerst jarig is", () => {
    const list = upcomingBirthdays([person({ id: "a", name: "A", birthDay: 1, birthMonth: 3 }), person({ id: "b", name: "B", birthDay: 20, birthMonth: 12 })], today);
    expect(list.map((x) => x.person.name)).toEqual(["B", "A"]);
    expect(daysLabel(0)).toContain("Vandaag");
    expect(daysLabel(1)).toBe("Morgen");
  });
  it("kiest een passend feest en vult datum en naam in", () => {
    const slugs = new Set(["kinderfeest", "tienerfeest", "verjaardagsfeest"]);
    const kid = nextBirthday(person({ birthDay: 3, birthMonth: 4, birthYear: 2020 }), today)!;
    expect(planPartyHref(kid, slugs)).toBe("/feesten/kinderfeest?datum=2027-04-03&naam=Sem+wordt+7");
    const adult = nextBirthday(person({ name: "Lisa", birthDay: 3, birthMonth: 4, birthYear: 1990 }), today)!;
    expect(planPartyHref(adult, slugs)).toContain("/feesten/verjaardagsfeest?");
  });
  it("maakt een agenda-bestand dat elk jaar terugkomt met herinnering", () => {
    const ics = birthdaysIcs([person({ birthDay: 3, birthMonth: 4, birthYear: 2020 }), person({ id: "p2", name: "Schrikkel", birthDay: 29, birthMonth: 2 }), person({ id: "p3", name: "Leeg" })], new Date(2026, 11, 12));
    expect(ics).toContain("RRULE:FREQ=YEARLY\r\n");
    expect(ics).toContain("DTSTART;VALUE=DATE:20200403");
    expect(ics).toContain("BYMONTHDAY=-1");
    expect(ics).toContain("TRIGGER:-P7D");
    expect(ics).not.toContain("Leeg");
    expect(validDayMonth(31, 4)).toBe(false);
  });
  it("controleert invoer", () => {
    expect(personSchema.safeParse({ name: "Sem", birthDay: 31, birthMonth: 4 }).success).toBe(false);
    expect(personSchema.safeParse({ name: "Sem", birthDay: 3, birthMonth: null }).success).toBe(false);
    expect(personSchema.safeParse({ name: "Sem", birthDay: 3, birthMonth: 4 }).success).toBe(true);
    expect(favoriteSchema.safeParse({ path: "https://evil.com", title: "x", on: true }).success).toBe(false);
    expect(favoriteSchema.safeParse({ path: "/feesten/kinderfeest", title: "x", on: true }).success).toBe(true);
  });
});

describe("account: feest herhalen (namen en datums)", () => {
  it("hoogt leeftijd, jaartal en datum op", () => {
    expect(nextYearName("Sem wordt 6")).toBe("Sem wordt 7");
    expect(nextYearName("Lisa 30 jaar")).toBe("Lisa 31 jaar");
    expect(nextYearName("Kerst 2026")).toBe("Kerst 2027");
    expect(nextYearName("Tuinfeest")).toBe("Tuinfeest");
    expect(nextYearDate("2028-02-29")).toBe("2029-02-28");
    expect(nextYearDate(null)).toBeNull();
  });
});

describe("fotomuur: regels en zip", () => {
  it("herkent JPEG, telt dagen af en maakt namen schoon", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
    expect(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(false);
    expect(daysLeft(new Date().toISOString())).toBe(PHOTO_KEEP_DAYS);
    expect(daysLeft(new Date(Date.now() - 40 * 86400_000).toISOString())).toBe(0);
    expect(cleanGuestName("  <b>Oma</b>  ")).toBe("bOma/b");
    expect(MAX_PHOTOS_PER_PARTY).toBe(100);
    expect(PHOTO_KEEP_DAYS).toBe(30);
  });
  it("maakt een geldig zip-bestand", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    const zip = makeZip([{ name: "a.jpg", data: new Uint8Array([1, 2, 3]) }]);
    const v = new DataView(zip.buffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50);
    expect(v.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(v.getUint16(zip.length - 22 + 10, true)).toBe(1);
  });
});
