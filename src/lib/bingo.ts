/** Feestbingo: thema's met woorden en een generator voor unieke 5x5-kaarten (midden is vrij). */

export interface BingoTheme {
  id: string;
  name: string;
  emoji: string;
  /** Uitleg voor de spelleider. */
  howTo: string;
  words: string[];
}

export const BINGO_THEMES: BingoTheme[] = [
  {
    id: "kerst",
    name: "Kerstbingo",
    emoji: "🎄",
    howTo: "Lees de woorden één voor één voor (of laat ze uit een kom trekken). Wie een woord op zijn kaart heeft, streept het af. Vijf op een rij? BINGO!",
    words: [
      "Kerstboom", "Piek", "Kerstbal", "Sneeuwpop", "Rendier", "Kerstman", "Arreslee", "Kaarsje", "Hulst", "Maretak",
      "Kerststol", "Kalkoen", "Gourmet", "Cadeautje", "Sneeuwvlok", "Engel", "Ster", "Kerstmuts", "Kerstmarkt", "Glühwein",
      "Kerstkrans", "Lichtjes", "Kerstkaart", "Kerstdiner", "Openhaard", "Warme sokken", "Kerstlied", "Schaatsen", "Kerstsok", "Peperkoek",
      "Kerststal", "Klokken",
    ],
  },
  {
    id: "sinterklaas",
    name: "Sinterklaasbingo",
    emoji: "🎁",
    howTo: "De spelleider trekt de woorden. Streep af wat je hoort. Een rij vol? Roep BINGO en kies een cadeautje van de stapel!",
    words: [
      "Pepernoot", "Kruidnoot", "Chocoladeletter", "Mijter", "Staf", "Paard", "Stoomboot", "Schoen", "Wortel", "Gedicht",
      "Surprise", "Marsepein", "Speculaas", "Taai-taai", "Schoorsteen", "Pakjesavond", "Zak", "Dak", "Rood", "Goud",
      "Lootje", "Inpakpapier", "Spaanse vlag", "Het grote boek", "Sinterklaasliedje", "Strooigoed", "Amerigo", "Ring", "Baard", "Mantel",
      "Intocht", "Schuimpje",
    ],
  },
  {
    id: "feest",
    name: "Feestavond-bingo",
    emoji: "🥳",
    howTo: "Iedereen krijgt aan het begin van de avond een kaart. Gebeurt er iets van je kaart? Afstrepen! Wie het eerst een rij vol heeft, wint. Geen spelleider nodig.",
    words: [
      "Iemand zingt vals mee", "Er valt een glas om", "Iemand danst op een stoel", "Er wordt een toost uitgebracht", "Iemand komt te laat",
      "Iemand vertelt een mop", "Er wordt een groepsfoto gemaakt", "Iemand draagt dezelfde kleur als jij", "Iemand vraagt om de wifi", "Iemand gaat als eerste naar huis",
      "Polonaise", "Iemand roept 'nog eentje dan!'", "Er wordt over het weer gepraat", "Iemand maakt een selfie", "Iemand verstopt zich in de keuken",
      "Iemand doet een dansje", "Er wordt 'Lang zal hij leven' gezongen", "Iemand vergeet een naam", "Iemand verschijnt in een opvallende outfit", "Er gaat een telefoon af",
      "Iemand wil een ander liedje", "Er wordt geknuffeld", "Iemand zegt 'wat ben je groot geworden'", "Iemand ruimt al op", "Iemand eet het laatste hapje",
      "Iemand lacht heel hard", "Iemand krijgt een compliment", "Iemand maakt een videobericht",
    ],
  },
  {
    id: "babyshower",
    name: "Babyshower-bingo",
    emoji: "🍼",
    howTo: "Terwijl de cadeautjes worden uitgepakt, streep je af wat je ziet. Wie als eerste een rij vol heeft, wint een prijsje.",
    words: [
      "Rompertje", "Slabbetje", "Speen", "Knuffel", "Luiers", "Boekje", "Fles", "Sokjes", "Mutsje", "Dekentje",
      "Rammelaar", "Badcape", "Muziekdoosje", "Hydrofiele doek", "Bodylotion", "Schoentjes", "Babyfoon", "Speelkleed", "Fotolijstje", "Kraampakket",
      "Spuugdoekje", "Nachtlampje", "Badspeeltje", "Commodekussen", "Draagzak", "Kraamcadeau", "Wipstoeltje", "Slaapzak", "Washandje", "Badeendje",
    ],
  },
  {
    id: "bruiloft",
    name: "Bruiloftbingo",
    emoji: "💍",
    howTo: "Leg op elke tafel een paar kaarten. Gebeurt het op de bruiloft? Afstrepen! Wie het eerst een rij vol heeft, gaat met het bruidspaar op de foto.",
    words: [
      "Iemand huilt bij het ja-woord", "De ringen", "Rijst of confetti", "Openingsdans", "Bruidstaart", "Toespraak van een getuige", "Iemand vangt het boeket",
      "Kus van het bruidspaar", "Groepsfoto", "Oude liefdesfoto", "Champagne", "Iemand verliest zijn das", "Polonaise", "Speech van de ouders",
      "Iemand danst op blote voeten", "Een spelletje voor het paar", "Selfie met de bruid", "Iemand zegt 'wat een mooie jurk'", "Lied voor het bruidspaar",
      "Fotobooth", "Iemand vergeet bijna de ringen", "Late snack", "Applaus", "Iemand zingt mee met de band", "De bruidegom danst", "Een traan van de vader",
      "Gasten op de dansvloer", "Een fotoshoot buiten",
    ],
  },
];

/** Klein, voorspelbaar willekeur-getal (mulberry32), zodat kaarten met hetzelfde zaadje gelijk blijven. */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FREE = "★ VRIJ ★";

/** Maakt `count` unieke kaarten van 25 vakjes (rij voor rij), met het middelste vak vrij. */
export function makeCards(words: string[], count: number, seed = 1): string[][] {
  if (words.length < 24) throw new Error("Minstens 24 woorden nodig");
  const rng = seededRng(seed);
  const cards: string[][] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (cards.length < count && guard++ < count * 50) {
    const pool = [...words];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, 24);
    const key = [...picked].sort().join("|") + picked.join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push([...picked.slice(0, 12), FREE, ...picked.slice(12)]);
  }
  return cards;
}
