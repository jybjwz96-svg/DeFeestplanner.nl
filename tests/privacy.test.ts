import { beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const ME = "33333333-3333-3333-3333-333333333333";
vi.mock("@/lib/auth", () => ({ requireAccountId: async () => ME, clearAccountCookies: async () => {} }));
import { openDatabase, setDbForTests } from "@/lib/db/sqlite";
import { createAccount, createPerson, getAccount } from "@/lib/db/account";
import { createPlan, getPlan } from "@/lib/db/plans";
import { GET as exportData } from "@/app/api/account/gegevens/route";
import { DELETE as deleteAccountRoute } from "@/app/api/account/route";

beforeAll(() => {
  delete process.env.SUPABASE_URL;
  setDbForTests(openDatabase(":memory:"));
});

const plan = (name: string) => createPlan(ME, { partyType: null, name, description: "", date: "2027-05-01", guests: 10, location: "binnen", areaM2: null, style: "", wishes: "" }, [], []);

describe("privacy: gegevens downloaden en account verwijderen", () => {
  it("download bevat je gegevens, maar geen geheime linkcodes", async () => {
    await createAccount({ id: ME, sub: "google-123", email: "test@example.com", name: "Test", newsletter: false });
    await createPerson(ME, { name: "Oma", relation: "familie", birthDay: 1, birthMonth: 2, birthYear: null, notes: "", ideas: [] });
    await plan("Verjaardag");
    const res = await exportData();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toContain("attachment");
    const text = await res.text();
    const data = JSON.parse(text);
    expect(data.account.email).toBe("test@example.com");
    expect(data.mijnMensen[0].name).toBe("Oma");
    expect(data.feesten[0].planning.plan.name).toBe("Verjaardag");
    expect(text).not.toMatch(/"(editToken|shareToken|sub)"/);
  });

  it("verwijderen haalt standaard ook opgeslagen feesten weg", async () => {
    const p = await plan("Weg ermee");
    const res = await deleteAccountRoute(new Request("http://x/api/account", { method: "DELETE" }));
    expect(res.status).toBe(200);
    expect(await getAccount(ME)).toBeNull();
    expect(await getPlan(p.id)).toBeNull();
  });

  it("met bewaarFeesten=1 blijven feesten op het apparaat", async () => {
    await createAccount({ id: ME, sub: "google-123", email: "test@example.com", name: "Test", newsletter: false });
    const p = await plan("Blijft");
    await deleteAccountRoute(new Request("http://x/api/account?bewaarFeesten=1", { method: "DELETE" }));
    expect(await getAccount(ME)).toBeNull();
    expect(await getPlan(p.id)).not.toBeNull();
  });
});
