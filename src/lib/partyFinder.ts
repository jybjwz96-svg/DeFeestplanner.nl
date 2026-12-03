/**
 * "Welk feest past bij mij?": drie vragen, en een eenvoudige puntentelling
 * die een standaardfeest en een stijl voorstelt. Pure functies, dus te testen.
 */

export type Who = "kinderen" | "tieners" | "vrienden" | "familie" | "buren";
export type Size = "klein" | "middel" | "groot";
export type Vibe = "gezellig" | "uitbundig" | "chic" | "buiten" | "verkleden";

export interface FinderAnswers {
  who: Who;
  size: Size;
  vibe: Vibe;
}

export const QUESTIONS = [
  {
    key: "who",
    question: "Voor wie is het feest?",
    options: [
      { id: "kinderen", label: "Kinderen", emoji: "🧒" },
      { id: "tieners", label: "Tieners", emoji: "🎧" },
      { id: "vrienden", label: "Vrienden", emoji: "🥂" },
      { id: "familie", label: "Familie, alle leeftijden", emoji: "👨‍👩‍👧" },
      { id: "buren", label: "Buren of collega's", emoji: "🏘️" },
    ],
  },
  {
    key: "size",
    question: "Hoeveel gasten ongeveer?",
    options: [
      { id: "klein", label: "Klein, tot 15", emoji: "🪑" },
      { id: "middel", label: "Gemiddeld, 15 tot 50", emoji: "🍽️" },
      { id: "groot", label: "Groot, meer dan 50", emoji: "🎪" },
    ],
  },
  {
    key: "vibe",
    question: "Welke sfeer zoek je?",
    options: [
      { id: "gezellig", label: "Gezellig en ontspannen", emoji: "🕯️" },
      { id: "uitbundig", label: "Uitbundig, met dansen", emoji: "🪩" },
      { id: "chic", label: "Chic en stijlvol", emoji: "✨" },
      { id: "buiten", label: "Lekker buiten", emoji: "☀️" },
      { id: "verkleden", label: "Verkleden en thema", emoji: "🎭" },
    ],
  },
] as const;

interface Profile {
  who: Who[];
  size: Size[];
  vibe: Vibe[];
  /** Maanden (0-11) waarin dit feest extra goed past. */
  months?: number[];
  /** Feesten die je niet zomaar "kiest" (bijv. bruiloft) krijgen minder punten. */
  occasion?: boolean;
}

const PROFILES: Record<string, Profile> = {
  zomerfeest: { who: ["vrienden", "familie", "buren"], size: ["middel", "groot"], vibe: ["buiten", "gezellig"], months: [5, 6, 7] },
  verjaardagsfeest: { who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["gezellig", "uitbundig"] },
  kinderfeest: { who: ["kinderen"], size: ["klein", "middel"], vibe: ["gezellig", "uitbundig", "verkleden", "buiten"] },
  themafeest: { who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["verkleden", "uitbundig"], months: [9] },
  winterfeest: { who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["gezellig"], months: [0, 1, 11] },
  kerstfeest: { who: ["familie", "vrienden", "buren"], size: ["klein", "middel"], vibe: ["gezellig", "chic"], months: [11] },
  bruiloft: { who: ["familie", "vrienden"], size: ["groot"], vibe: ["chic"], occasion: true },
  babyshower: { who: ["vrienden", "familie"], size: ["klein"], vibe: ["gezellig"], occasion: true },
  jubileumfeest: { who: ["familie", "buren"], size: ["middel", "groot"], vibe: ["chic", "gezellig"], occasion: true },
  buurtfeest: { who: ["buren", "familie"], size: ["groot"], vibe: ["buiten", "gezellig"], months: [4, 5, 6, 7, 8] },
  koningsdag: { who: ["buren", "familie", "kinderen"], size: ["middel", "groot"], vibe: ["buiten", "uitbundig", "verkleden"], months: [3] },
  voetbalfeest: { who: ["vrienden", "buren"], size: ["klein", "middel"], vibe: ["uitbundig"], months: [5, 6] },
  sinterklaas: { who: ["familie", "kinderen"], size: ["klein"], vibe: ["gezellig", "verkleden"], months: [10, 11] },
  carnaval: { who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["verkleden", "uitbundig"], months: [1, 2] },
  pasen: { who: ["familie", "kinderen"], size: ["klein", "middel"], vibe: ["gezellig"], months: [2, 3] },
  genderreveal: { who: ["familie", "vrienden"], size: ["klein", "middel"], vibe: ["gezellig"], occasion: true },
  vrijgezellenfeest: { who: ["vrienden"], size: ["klein", "middel"], vibe: ["uitbundig", "verkleden"], occasion: true },
  afscheidsfeest: { who: ["buren", "vrienden"], size: ["middel"], vibe: ["gezellig", "chic"], occasion: true },
  housewarming: { who: ["vrienden", "familie", "buren"], size: ["klein", "middel"], vibe: ["gezellig"] },
  tienerfeest: { who: ["tieners"], size: ["middel"], vibe: ["uitbundig", "verkleden"] },
  communie: { who: ["familie", "kinderen"], size: ["middel"], vibe: ["chic", "gezellig"], occasion: true },
};

/** Stijlen per sfeer, de beste eerst. */
const VIBE_STYLES: Record<Vibe, string[]> = {
  gezellig: ["landelijk", "bohemian", "scandinavisch", "botanisch", "winterwonderland", "pastel"],
  uitbundig: ["disco", "neon", "kleurrijk", "ibiza", "tropical"],
  chic: ["goud-glamour", "klassiek", "zwart-wit", "romantisch", "modern"],
  buiten: ["ibiza", "tropical", "mediterraan", "landelijk", "botanisch"],
  verkleden: ["kleurrijk", "sprookje", "avontuur", "disco", "neon", "oranje"],
};

export interface FinderResult {
  party: string;
  style: string;
  score: number;
}

/** Geeft de drie best passende feesten, elk met een stijl. */
export function findParties(a: FinderAnswers, partyStyles: Record<string, string[]>, month = new Date().getMonth()): FinderResult[] {
  const scored = Object.entries(PROFILES)
    .filter(([slug]) => slug in partyStyles)
    .map(([slug, p]) => {
      let score = 0;
      if (p.who.includes(a.who)) score += 4;
      if (p.vibe.includes(a.vibe)) score += 3;
      if (p.size.includes(a.size)) score += 2;
      if (p.months?.includes(month)) score += 2;
      if (p.occasion) score -= 2;
      // Kinderen en tieners horen echt bij hun eigen feest.
      if ((a.who === "kinderen" || a.who === "tieners") && !p.who.includes(a.who)) score -= 4;
      return { slug, score };
    })
    .sort((x, y) => y.score - x.score);

  return scored.slice(0, 3).map(({ slug, score }) => {
    const styles = partyStyles[slug] ?? [];
    const style = VIBE_STYLES[a.vibe].find((s) => styles.includes(s)) ?? styles[0] ?? VIBE_STYLES[a.vibe][0];
    return { party: slug, style, score };
  });
}
