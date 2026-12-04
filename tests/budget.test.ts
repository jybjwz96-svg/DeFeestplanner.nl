import { describe, expect, it } from "vitest";
import { budgetSummary, parseAmount } from "@/components/budget/BudgetCounter";
import { BRING_MARKER, forNameOf, isBringList, listWords } from "@/lib/wishlist";

describe("budgetteller", () => {
  it("leest bedragen in Nederlandse en Engelse notatie", () => {
    expect(parseAmount("12,50")).toBe(12.5);
    expect(parseAmount("12.50")).toBe(12.5);
    expect(parseAmount("1.250,00")).toBe(1250);
    expect(parseAmount(" 30 ")).toBe(30);
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
  it("rekent uitgegeven, over en percentage uit", () => {
    const s = budgetSummary({ budget: 100, entries: [{ id: "a", what: "x", amount: 30.1 }, { id: "b", what: "y", amount: 19.9 }] });
    expect(s).toEqual({ spent: 50, left: 50, pct: 50 });
    expect(budgetSummary({ budget: 20, entries: [{ id: "a", what: "x", amount: 30 }] }).left).toBe(-10);
    expect(budgetSummary({ budget: null, entries: [] }).left).toBeNull();
  });
});

describe("meeneemlijst", () => {
  it("herkent het merkteken en toont het nooit als naam", () => {
    expect(isBringList({ forName: BRING_MARKER })).toBe(true);
    expect(forNameOf({ forName: BRING_MARKER })).toBe("");
    expect(forNameOf({ forName: "Sem" })).toBe("Sem");
    expect(listWords(true).action).toBe("Ik neem dit mee");
  });
});
