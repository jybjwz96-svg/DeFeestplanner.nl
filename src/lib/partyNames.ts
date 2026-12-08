/**
 * Leuke, passende feestnamen bij een omschrijving of feesttype.
 * Eerst het thema dat het best past (op trefwoorden), anders algemene namen.
 */

interface NameSet {
  keywords: string[];
  names: string[];
}

const SETS: NameSet[] = [
  { keywords: ["kampvuur", "marshmallow", "vuurkorf", "gitaar"], names: ["Vonken & Verhalen", "Marshmallow Night", "Kampvuur & Kletsverhalen", "Rond het Vuur"] },
  { keywords: ["picknick", "park", "kleden", "picknickmand"], names: ["Picknick in het Park", "Mandjes & Madeliefjes", "Gras, Zon & Gezelligheid", "Het Grote Kleedjesfeest"] },
  { keywords: ["silent disco", "koptelefoon", "kanalen"], names: ["Silent Night Fever", "Shhh... Disco!", "Koptelefoon Kermis", "Dansen in Stilte"] },
  { keywords: ["fout feest", "foute outfit", "foutste", "foute meezinger"], names: ["Fout & Fabulous", "De Foutste Avond van het Jaar", "Guilty Pleasures Party", "Hartstikke Fout"] },
  { keywords: ["logeer", "slaapzak", "tentje", "pyjama"], names: ["Pyjama Party", "Slaapzak Soirée", "Nacht vol Giechels", "Wakker tot Middernacht"] },
  { keywords: ["filmavond", "popcorn", "beamer", "bioscoop"], names: ["Popcorn & Premières", "Bioscoop aan Huis", "Lights, Camera, Popcorn!", "Filmavond Deluxe"] },
  { keywords: ["speurtocht", "vossenjacht", "schatkist", "schatzoek"], names: ["De Grote Schattenjacht", "Op Zoek naar de Schat", "Speurneuzen op Pad", "Vossenjacht Avontuur"] },
  { keywords: ["workshop", "schilderen", "bloemschikken", "creatief"], names: ["Paint & Proost", "Kunst & Kletsen", "Creatieve Avond", "Handen uit de Mouwen"] },
  { keywords: ["diner", "dinner", "etentje"], names: ["Dinner Deluxe", "Aan Tafel!", "Kaarslicht & Kletsen"] },
  { keywords: ["buurt", "straat"], names: ["Straat vol Feest", "Buren Bash", "Samen op Straat"] },
  { keywords: ["cocktail", "mocktail", "summer", "zomeravond", "zomer", "sunset", "zwoel"], names: ["Summer Sips & Sunsets", "Cocktails onder de Sterren", "Zomerse Shake-Up", "Sunset & Spritz", "Shaken, not Stirred"] },
  { keywords: ["hollands", "bitterbal", "stamppot", "kroket", "haring", "oranje", "koningsdag"], names: ["Bitterbal Bonanza", "Oer-Hollandse Avond", "Gezelligheid Kent Geen Tijd", "Oranje Boven-feest", "Lekker Hollands"] },
  { keywords: ["bbq", "barbecue", "grill"], names: ["Grill & Chill", "Vuur & Vrienden", "Barbecue Bonanza", "Sizzle in de Tuin"] },
  { keywords: ["hawaii", "tropisch", "tropical", "luau", "beach", "strand", "ibiza"], names: ["Aloha Avond", "Tropical Vibes", "Beach Please!", "Palmbomen & Pina Colada's"] },
  { keywords: ["80", "tachtig", "disco", "retro", "foute", "fout"], names: ["Back to the 80s", "Disco Inferno", "Foute Party Deluxe", "Neon Nights"] },
  { keywords: ["moordspel", "murder", "mystery", "detective", "whodunit", "dader", "cluedo"], names: ["Moord op het Menu", "Wie Was het?", "Dodelijk Diner", "Murder at Midnight", "Het Geheim van de Gastheer"] },
  { keywords: ["gatsby", "jaren 20", "jaren-20", "swing", "charleston", "twenties", "gala", "chic", "glamour"], names: ["The Roaring Twenties", "Gatsby Gala", "Glitter & Glamour", "Champagne & Charleston"] },
  { keywords: ["gala", "dresscode", "champagne", "black tie"], names: ["Black Tie & Bubbels", "Gala of the Year", "Een Avond vol Glans", "Bubbels & Bowties"] },
  { keywords: ["halloween", "griezel", "spook", "horror"], names: ["Griezelnacht", "Spooky Soirée", "Monster Bash", "Pompoen & Paniek"] },
  { keywords: ["kerst", "christmas", "xmas"], names: ["Twinkle Night", "Kerst met een Strik", "Jingle & Mingle", "Warme Kerstavond"] },
  { keywords: ["winter", "gluhwein", "glühwein", "vuurkorf", "kampvuur"], names: ["Winterglow", "Vuur & Glühwein", "Cozy Winter Night", "Warme Handen, Warme Harten"] },
  { keywords: ["sinterklaas", "pakjesavond", "pieten"], names: ["Pakjesavond Deluxe", "Pepernoten & Poëzie", "Sint Surprise Party"] },
  { keywords: ["carnaval"], names: ["Alaaf & Alles", "Polonaise Paradijs", "Carnaval Kriebels"] },
  { keywords: ["kinder", "kids", "kinderen", "dino", "piraten", "prinses", "superheld"], names: ["Feest der Kleine Helden", "Mini Mega Party", "Avonturenfeest", "Ballonnen & Bende"] },
  { keywords: ["tiener", "tieners", "silent disco"], names: ["Teen Night Out", "Volume Omhoog!", "Squad Party"] },
  { keywords: ["bruiloft", "trouw", "huwelijk"], names: ["Ja, We Doen Het!", "Love & Laughter", "Voor Altijd Feest"] },
  { keywords: ["baby", "babyshower", "zwanger"], names: ["Little One Love", "Baby on Board", "Oh Baby!"] },
  { keywords: ["vrijgezellen"], names: ["Last Fling before the Ring", "Laatste Vrijheid", "Bride Squad"] },
  { keywords: ["afscheid", "pensioen"], names: ["Tot Ziens & Proost", "Een Nieuw Hoofdstuk", "Bedankt & Tot Gauw"] },
  { keywords: ["housewarming", "verhuis", "nieuwe huis"], names: ["Welkom Thuis Feest", "Sleutel & Sekt", "Home Sweet Party"] },
  { keywords: ["borrel"], names: ["Proost & Praat", "Borrel met Bubbels", "Hapje Drankje Avond"] },
  { keywords: ["quiz", "pubquiz"], names: ["Quiz & Quatsch", "Breinbrekers Borrel", "Wie Weet Het Wint"] },
  { keywords: ["karaoke", "zingen"], names: ["Zing-Along Soirée", "Sterren van de Microfoon", "Vals Maar Vrolijk"] },
  { keywords: ["dansen", "dj", "dansfeest"], names: ["Dancing Queen Night", "Dansvloer Vol", "Beats & Bubbels"] },
  { keywords: ["spelletje", "bordspel", "spellen"], names: ["Spellen & Snacks", "Game On!", "Dobbelsteen Avond"] },
  { keywords: ["borrel", "drankje", "proost"], names: ["Proost op Ons", "Borrel & Bubbels", "Even Bijpraten"] },
  { keywords: ["wijn", "kaas"], names: ["Wijn & Weetjes", "Kaas, Wijn & Vrienden", "Proef de Avond"] },
  { keywords: ["brunch", "ontbijt"], names: ["Brunch & Bubbels", "Zondag Zalig", "Croissants & Cappuccino"] },
  { keywords: ["high tea", "thee"], names: ["High Tea & Hapjes", "Theetijd!", "Tea Time Deluxe"] },
  { keywords: ["jubileum", "jaar getrouwd", "jarig", "verjaardag", "jaar"], names: ["Hiep Hiep Hoera!", "Jarig & Jolig", "Feest van het Jaar", "Taart & Toeters"] },
];

const GENERIC = ["Party Time!", "Gewoon Gezellig", "Feest van het Jaar", "Samen Vieren", "Let's Celebrate"];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Alle passende namen, het best passende thema eerst. */
export function partyNameOptions(text: string): string[] {
  const t = norm(text);
  const scored = SETS.map((s) => ({ s, hits: s.keywords.filter((k) => t.includes(norm(k))).length })).filter((x) => x.hits > 0);
  scored.sort((a, b) => b.hits - a.hits);
  const names = scored.flatMap((x) => x.s.names);
  return [...new Set([...names, ...(names.length ? [] : GENERIC)])];
}

/** Eén passende naam; met `index` kies je de volgende (bijv. voor een "andere naam"-knop). */
export function partyName(text: string, index = 0): string {
  const options = partyNameOptions(text);
  return options[((index % options.length) + options.length) % options.length];
}
