/**
 * "Hoeveel heb ik nodig?": vuistregels voor eten, drinken en wegwerpspullen per feest.
 * Zelfde regels als de gids "Hoeveel eten en drinken per persoon". Geen prijzen.
 */
export type FoodKind = "borrel" | "maaltijd" | "bbq" | "taart";

export interface AmountInput {
  adults: number;
  kids: number;
  hours: number;
  food: FoodKind;
  /** Deel van de volwassenen dat alcohol drinkt (0 tot 1). */
  alcoholShare: number;
}

export interface AmountLine {
  group: "Drinken" | "Eten" | "Spullen";
  what: string;
  /** Zoekwoord voor de winkelknoppen (alleen bij spullen die je online koopt). */
  search?: string;
  amount: string;
  hint?: string;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
const up = (n: number) => Math.ceil(n - 1e-9);

/** Drankjes per persoon: twee in het eerste uur, daarna één per uur. */
export const drinksPerPerson = (hours: number) => (hours <= 0 ? 0 : 1 + hours);

export function calculateAmounts(raw: AmountInput): AmountLine[] {
  const adults = Math.round(clamp(raw.adults, 0, 1000));
  const kids = Math.round(clamp(raw.kids, 0, 1000));
  const hours = clamp(raw.hours, 1, 24);
  const share = clamp(raw.alcoholShare, 0, 1);
  const guests = adults + kids;
  if (guests === 0) return [];

  const perPerson = drinksPerPerson(hours);
  const drinkers = Math.round(adults * share);
  const alcoholDrinks = drinkers * perPerson;
  const softDrinks = (guests - drinkers) * perPerson + drinkers * 1; // drinkers nemen ook nog een glas fris of water
  // Bier en wijn half om half
  const beerGlasses = up(alcoholDrinks * 0.5);
  const wineGlasses = up(alcoholDrinks * 0.5);
  const lines: AmountLine[] = [];

  if (softDrinks > 0) lines.push({ group: "Drinken", what: "Fris, sap en water", amount: `${up((softDrinks * 0.25) / 1.5)} flessen van 1,5 liter`, hint: "Reken op een glas van 25 cl per drankje." });
  if (beerGlasses > 0) lines.push({ group: "Drinken", what: "Bier", amount: `${beerGlasses} flesjes (${up(beerGlasses / 24)} krat${up(beerGlasses / 24) === 1 ? "" : "ten"})` });
  if (wineGlasses > 0) lines.push({ group: "Drinken", what: "Wijn", amount: `${up(wineGlasses / 5)} flessen`, hint: "Uit een fles gaan ongeveer 5 glazen." });
  lines.push({ group: "Drinken", what: "IJsblokjes", amount: `${up(guests * 0.5)} kilo`, hint: "Voor koelen en in de glazen; op warme dagen meer." });

  const snacks = raw.food === "borrel" ? 9 : raw.food === "taart" ? 3 : 4;
  lines.push({ group: "Eten", what: raw.food === "borrel" ? "Hapjes" : "Hapjes vooraf", amount: `${up(adults * snacks + kids * Math.ceil(snacks / 2))} stuks`, hint: raw.food === "borrel" ? "Zonder maaltijd zo'n 8 tot 10 per persoon." : undefined });
  if (raw.food === "bbq") {
    lines.push({ group: "Eten", what: "Vlees of vega", amount: `${(Math.round((adults * 0.225 + kids * 0.11) * 10) / 10).toLocaleString("nl-NL")} kilo`, hint: "Zo'n 225 gram per volwassene, de helft voor kinderen." });
    lines.push({ group: "Eten", what: "Stokbrood", amount: `${up(guests / 4)} stuks` });
    lines.push({ group: "Eten", what: "Salades en bijgerechten", amount: `${Math.max(1, Math.round(guests * 0.15 * 10) / 10).toLocaleString("nl-NL")} kilo`, hint: "Twee of drie soorten, samen zo'n 150 gram per persoon." });
  }
  if (raw.food === "maaltijd") lines.push({ group: "Eten", what: "Hoofdgerecht", amount: `${guests} porties`, hint: "Reken een paar porties extra voor de grote eters." });
  if (raw.food === "taart" || kids > 0) lines.push({ group: "Eten", what: "Taart", amount: `${up(guests / 10)} ${up(guests / 10) === 1 ? "taart" : "taarten"}`, hint: "Een gewone taart is genoeg voor 10 à 12 punten." });
  lines.push({ group: "Eten", what: "Chips en nootjes", amount: `${up(guests / 5)} zakken` });

  lines.push({ group: "Spullen", what: "Bekers of glazen", search: "wegwerpbekers feest", amount: `${up(guests * 2.5)} stuks`, hint: "Mensen pakken vaak een nieuwe." });
  lines.push({ group: "Spullen", what: "Bordjes", search: "bordjes wegwerp feest", amount: `${up(guests * (raw.food === "borrel" ? 1.5 : 2))} stuks` });
  lines.push({ group: "Spullen", what: "Servetten", search: "servetten feest", amount: `${up(guests * 3)} stuks` });
  if (raw.food !== "borrel") lines.push({ group: "Spullen", what: "Bestek", search: "wegwerpbestek", amount: `${up(guests * 1.2)} sets` });
  lines.push({ group: "Spullen", what: "Vuilniszakken", search: "vuilniszakken 60 liter", amount: `${up(guests / 15) + 1} stuks` });
  return lines;
}
