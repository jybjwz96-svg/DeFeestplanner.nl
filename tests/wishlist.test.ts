import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { addWishItem, claimWishItem, createWishlist, deleteWishlist, getWishlist, getWishlistByToken, getWishlistOwner, listWishlists, unclaimWishItem, updateWishlist } from "@/lib/db/wishlists";
import { linkLabel, ownerView, publicView, safeUrl } from "@/lib/wishlist";
import { shareText, wishlistLine } from "@/lib/invitation";
import { STYLES, styleFromText } from "@/data/styles";

beforeAll(() => {
  delete process.env.SUPABASE_URL;
  setDbForTests(openDatabase(":memory:"));
});

describe("wenslijst: hulpfuncties", () => {
  it("accepteert alleen http(s)-links", () => {
    expect(safeUrl("https://www.bol.com/nl/p/iets/123")).toBe("https://www.bol.com/nl/p/iets/123");
    expect(safeUrl("bol.com/nl/p/x")).toBe("https://bol.com/nl/p/x");
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("data:text/html,hoi")).toBeNull();
    expect(safeUrl("")).toBeNull();
    expect(safeUrl("geen link")).toBeNull();
    expect(linkLabel("https://www.intertoys.nl/x")).toBe("intertoys.nl");
  });

  it("zet de wenslijst-link in de deeltekst van de uitnodiging", () => {
    expect(wishlistLine("https://www.defeestplanners.nl/cadeaulijst/abc")).toBe("🎁 Wenslijst: https://www.defeestplanners.nl/cadeaulijst/abc");
    expect(wishlistLine("javascript:x")).toBe("");
    const t = shareText({ title: "Sem wordt 6", intro: "Hoera", date: "", time: "", endTime: "", location: "", note: "", host: "", styleId: "modern", partyType: "kinderfeest", wishlistUrl: "https://x.nl/cadeaulijst/abc" });
    expect(t).toContain("🎁 Wenslijst: https://x.nl/cadeaulijst/abc");
  });
});

describe("wenslijst: opslag", () => {
  it("maakt een lijst, voegt wensen toe en voorkomt dubbel afstrepen", async () => {
    const list = await createWishlist("eigenaar-1", { planId: null, title: "Verlanglijst Sem", forName: "Sem", surprise: false });
    expect(await getWishlistOwner(list.id)).toBe("eigenaar-1");
    const a = await addWishItem(list.id, { name: "LEGO kazerne", url: "https://www.bol.com/x", note: "", qty: 1 });
    await addWishItem(list.id, { name: "Puzzel", url: null, note: "100 stukjes", qty: 2 });

    const first = await claimWishItem(list.id, a.id, "Tante Ria");
    expect(first.ok).toBe(true);
    const second = await claimWishItem(list.id, a.id, "Oom Piet");
    expect(second).toEqual({ ok: false, reason: "al_afgestreept" });

    const pub = publicView((await getWishlistByToken(list.shareToken))!);
    expect(pub.items[0]).toMatchObject({ claimed: true, claimedName: "Tante Ria" });
    expect(JSON.stringify(pub)).not.toContain("claimKey");
    expect(JSON.stringify(pub)).not.toContain("eigenaar-1");

    // ongedaan maken alleen met de juiste sleutel
    expect(await unclaimWishItem(list.id, a.id, "verkeerde-sleutel-123")).toBe(false);
    expect(await unclaimWishItem(list.id, a.id, first.ok ? first.claimKey : "")).toBe(true);
    expect((await getWishlist(list.id))!.items[0].claimed).toBe(false);
  });

  it("verbergt afstrepen voor de maker in verrassingsmodus", async () => {
    const list = await createWishlist("eigenaar-2", { planId: null, title: "Cadeaus", forName: "", surprise: true });
    const item = await addWishItem(list.id, { name: "Fiets", url: null, note: "", qty: 1 });
    await claimWishItem(list.id, item.id, "Opa");
    const d = (await getWishlist(list.id))!;
    expect(d.items[0].claimed).toBe(true);
    expect(ownerView(d).items[0]).toMatchObject({ claimed: false, claimedName: "" });
    await updateWishlist(list.id, { surprise: false });
    expect(ownerView((await getWishlist(list.id))!).items[0].claimedName).toBe("Opa");
    expect((await listWishlists("eigenaar-2"))[0]).toMatchObject({ itemCount: 1 });
    await deleteWishlist(list.id);
    expect(await getWishlist(list.id)).toBeNull();
  });
});

describe("wenslijst: Supabase-migratie", () => {
  it("is geldig en idempotent", async () => {
    const db = new PGlite();
    await db.exec(fs.readFileSync("supabase/migrations/20261201000001_init.sql", "utf8"));
    const sql = fs.readFileSync("supabase/migrations/20261203000001_wenslijst.sql", "utf8");
    await db.exec(sql);
    await db.exec(sql);
    const cols = await db.query<{ column_name: string }>("select column_name from information_schema.columns where table_name = 'wishlist_items'");
    expect(cols.rows.map((r) => r.column_name)).toEqual(expect.arrayContaining(["claimed", "claimed_name", "claim_key", "url", "qty"]));
    for (const c of cols.rows.map((r) => r.column_name)) expect(c).not.toMatch(/price|prijs/);
  });
});

describe("feeststijlen", () => {
  it("heeft minstens 20 unieke stijlen met een volledig palet", () => {
    expect(STYLES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(STYLES.map((s) => s.id)).size).toBe(STYLES.length);
    for (const s of STYLES) {
      expect(s.palette, s.id).toHaveLength(4);
      for (const c of s.palette) expect(c, s.id).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(s.photos.length > 0 || !!s.motif, `${s.id} heeft foto's of een patroon`).toBe(true);
    }
  });

  it("herkent stijlen uit vrije tekst, het langste trefwoord wint", () => {
    expect(styleFromText("zwart wit feest")?.id).toBe("zwart-wit");
    expect(styleFromText("prinsessenfeest met eenhoorn")?.id).toBe("sprookje");
    expect(styleFromText("boho tuinfeest")?.id).toBe("bohemian");
    expect(styleFromText("Goud & glamour")?.id).toBe("goud-glamour");
  });
});

describe("winkels en cocktails", async () => {
  const { SHOPS, SERVICE_SEARCHES, shopSearchUrl, shopHomeUrl, shopsForCategory } = await import("@/lib/shops");
  const { COCKTAILS } = await import("@/data/cocktails");
  const { CATEGORIES } = await import("@/data/categories");

  it("heeft unieke winkels met geldige categorieën en https-links", () => {
    expect(new Set(SHOPS.map((s) => s.id)).size).toBe(SHOPS.length);
    const cats = new Set(CATEGORIES.map((c) => c.slug));
    for (const s of SHOPS) {
      for (const c of s.categories) expect(cats.has(c), `${s.id} → ${c}`).toBe(true);
      if (s.id === "partypro") expect(shopHomeUrl(s)).toContain("awinmid=102231");
      else if (s.daisycon) expect(shopHomeUrl(s)).toBe(s.daisycon);
      else expect(shopHomeUrl(s)).toBe(`https://www.${s.domain}/`);
      const u = new URL(shopSearchUrl(s, "slinger goud"));
      expect(u.protocol).toBe("https:");
      if (!s.search && !s.daisycon) expect(u.searchParams.get("q")).toBe(`site:${s.domain} slinger goud`);
    }
    for (const x of SERVICE_SEARCHES) expect(x.query.length).toBeGreaterThan(3);
    expect(shopsForCategory("dranken").some((s) => s.adult)).toBe(true);
  });

  it("cocktails: mocktails zonder alcohol, cocktails met", () => {
    expect(COCKTAILS.filter((c) => c.alcoholFree).length).toBeGreaterThanOrEqual(3);
    for (const c of COCKTAILS) {
      const hasAlcohol = c.ingredients.some((i) => i.kind === "alcohol");
      expect(hasAlcohol, c.id).toBe(!c.alcoholFree);
      expect(c.steps.length, c.id).toBeGreaterThan(0);
    }
    expect(new Set(COCKTAILS.map((c) => c.id)).size).toBe(COCKTAILS.length);
  });
});
