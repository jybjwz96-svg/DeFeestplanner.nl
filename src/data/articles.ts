import type { Article, QtyRule, Unit } from "@/lib/types";

/**
 * Artikelcatalogus.
 *
 * Alle prijzen hieronder zijn INDICATIEVE richtprijzen (geschatte gangbare
 * marktprijs in euro, incl. btw), geen actuele winkelprijzen. Daarom is
 * priceStatus overal "indicatief" en zijn leverancier en productlink leeg.
 * Wie een artikel met een echte leverancier en gecontroleerde prijs koppelt,
 * zet priceStatus op "geverifieerd" en vult supplierName/supplierUrl.
 */

type Def = {
  slug: string;
  name: string;
  description: string;
  category: string;
  unit: Unit;
  buy?: number;
  rent?: number;
  icon: string;
  qty: QtyRule;
  tags?: string[];
  alt?: string;
  tier?: Article["tier"];
};

/** Hoeveelheidsregel: vast deel + aantal per gast. */
const q = (base: number, perGuest: number, extra: Partial<QtyRule> = {}): QtyRule => ({ base, perGuest, ...extra });

const DEFS: Def[] = [
  /* ---------------- Decoratie ---------------- */
  { slug: "ballonnen-mix", name: "Ballonnen (mix, 30 stuks)", description: "Latex ballonnen in een kleurenset, geschikt voor helium of lucht.", category: "decoratie", unit: "pak", buy: 7.5, icon: "Circle", qty: q(1, 0.04, { max: 6 }), tags: ["ballon", "verjaardag", "kleur"], alt: "ballonnen" },
  { slug: "ballonnenboog", name: "Ballonnenboog (kit, ca. 2,5 m)", description: "Complete set voor een organische ballonnenboog, inclusief plakpunten en lint.", category: "decoratie", unit: "set", buy: 29, rent: 95, icon: "Rainbow", qty: q(1, 0), tags: ["ballon", "boog", "babyshower", "fotomoment"], alt: "ballonnen", tier: "comfort" },
  { slug: "cijferballon", name: "Cijfer- of letterfolieballon (XL)", description: "Grote folieballon met leeftijd, jaartal of initialen.", category: "decoratie", unit: "stuk", buy: 6.5, icon: "Hash", qty: q(2, 0), tags: ["ballon", "verjaardag", "jubileum", "leeftijd"] },
  { slug: "heliumtank", name: "Heliumtank (voor ca. 30 ballonnen)", description: "Wegwerp heliumtank om ballonnen te laten zweven.", category: "decoratie", unit: "stuk", buy: 32, icon: "Wind", qty: q(1, 0.01, { max: 3 }), tags: ["ballon", "helium"], tier: "comfort" },
  { slug: "slinger-vlaggetjes", name: "Vlaggetjeslijn (10 m)", description: "Stoffen of papieren vlaggetjesslinger voor binnen en buiten.", category: "decoratie", unit: "stuk", buy: 6, icon: "Flag", qty: q(2, 0.04, { max: 8 }), tags: ["slinger", "vlaggetjes", "tuin", "buurt", "hollands"], alt: "slinger" },
  { slug: "slinger-letters", name: "Letterslinger (tekst naar keuze)", description: "Slinger met tekst zoals 'Gefeliciteerd' of 'Hiep hiep hoera'.", category: "decoratie", unit: "stuk", buy: 5, icon: "Type", qty: q(1, 0), tags: ["slinger", "verjaardag", "tekst"], alt: "slinger" },
  { slug: "tafelloper", name: "Tafelloper (stof of jute, 3 m)", description: "Loper voor over de lengte van de tafel; basis voor de tafelaankleding.", category: "decoratie", unit: "stuk", buy: 9, rent: 4, icon: "RectangleHorizontal", qty: q(0, 0.1, { min: 1 }), tags: ["tafel", "aankleding"] },
  { slug: "tafelkleed", name: "Tafelkleed (wit, 6-persoons)", description: "Tafelkleed voor een standaard klaptafel of eettafel.", category: "decoratie", unit: "stuk", buy: 14, rent: 6, icon: "Square", qty: q(0, 0.125, { min: 1 }), tags: ["tafel", "aankleding", "bruiloft", "diner"] },
  { slug: "tafeldecoratie-set", name: "Tafeldecoratieset (per tafel)", description: "Kleine vaasjes, waxinehouders en confetti voor één tafel.", category: "decoratie", unit: "set", buy: 12, icon: "Flower2", qty: q(0, 0.125, { min: 1 }), tags: ["tafel", "aankleding", "decoratie"], alt: "tafeldeco" },
  { slug: "bloemstuk", name: "Bloemstuk voor op tafel", description: "Vers bloemstuk van de lokale bloemist (prijs sterk afhankelijk van seizoen).", category: "decoratie", unit: "stuk", buy: 35, icon: "Flower", qty: q(0, 0.125, { min: 1 }), tags: ["bloemen", "bruiloft", "jubileum", "tafel"], alt: "tafeldeco", tier: "premium" },
  { slug: "droogbloemen", name: "Droogbloemenboeket", description: "Duurzaam alternatief voor verse bloemen; blijft na het feest mooi.", category: "decoratie", unit: "stuk", buy: 18, icon: "Flower2", qty: q(0, 0.125, { min: 1 }), tags: ["bloemen", "duurzaam"], alt: "tafeldeco", tier: "comfort" },
  { slug: "welkomstbord", name: "Welkomstbord op ezel", description: "Groot bord met welkomsttekst bij de ingang (zelf beschrijven of laten bedrukken).", category: "decoratie", unit: "stuk", buy: 45, rent: 25, icon: "Presentation", qty: q(1, 0), tags: ["bruiloft", "welkom", "bord"], tier: "comfort" },
  { slug: "tafelnaamkaartjes", name: "Tafel- en naamkaartjes (set 50)", description: "Naamkaartjes en tafelnummers voor de tafelschikking.", category: "decoratie", unit: "set", buy: 12, icon: "Tags", qty: q(0, 0.02, { min: 1 }), tags: ["bruiloft", "tafelschikking", "diner"] },
  { slug: "confetti", name: "Tafelconfetti (zakje)", description: "Confetti om op tafel te strooien in de kleur van het feest.", category: "decoratie", unit: "pak", buy: 3, icon: "Sparkles", qty: q(1, 0.03, { max: 6 }), tags: ["tafel", "verjaardag"] },
  { slug: "themadecoratie", name: "Themadecoratiepakket", description: "Decoratiepakket passend bij het gekozen thema (wandbanners, hangers, tafelstukken).", category: "decoratie", unit: "set", buy: 39, icon: "Palette", qty: q(1, 0.02, { max: 4 }), tags: ["thema", "decoratie"] },
  { slug: "kinderdecoratie", name: "Kinderfeest-decoratieset", description: "Vrolijke set met slingers, hangers en tafeldeco in kinderthema.", category: "decoratie", unit: "set", buy: 19, icon: "Smile", qty: q(1, 0), tags: ["kinderen", "kinderfeest", "decoratie"] },
  { slug: "kerstboom", name: "Kerstboom (Nordmann, 1,5–1,8 m)", description: "Echte kerstboom, of gebruik je eigen kunstboom.", category: "decoratie", unit: "stuk", buy: 45, icon: "TreePine", qty: q(1, 0), tags: ["kerst", "winter"] },
  { slug: "kerstdecoratie", name: "Kerstdecoratieset (ballen, guirlande, pieken)", description: "Kerstballen, guirlandes en tafeldecoratie voor een complete kerstsfeer.", category: "decoratie", unit: "set", buy: 35, icon: "Gift", qty: q(1, 0.02, { max: 3 }), tags: ["kerst", "winter"] },
  { slug: "winterdecoratie", name: "Winterdecoratie (dennentakken, sterren)", description: "Dennengroen, houten sterren en lantaarntjes voor een winterse sfeer.", category: "decoratie", unit: "set", buy: 29, icon: "Snowflake", qty: q(1, 0.02, { max: 3 }), tags: ["winter", "kerst"] },
  { slug: "zomerdecoratie", name: "Zomerse decoratie (citrus, pampas, papieren waaiers)", description: "Frisse decoratie in zomerse tinten voor tafels en tent.", category: "decoratie", unit: "set", buy: 25, icon: "Sun", qty: q(1, 0.02, { max: 3 }), tags: ["zomer", "tuin", "tropisch"] },
  { slug: "oranje-decoratie", name: "Oranje/Hollandse decoratie", description: "Oranje vlaggetjes, rood-wit-blauwe slingers en tafeldecoratie.", category: "decoratie", unit: "set", buy: 22, icon: "Flag", qty: q(1, 0.02, { max: 3 }), tags: ["hollands", "oranje", "koningsdag"] },
  { slug: "fotocollage", name: "Fotocollage / fotowand met herinneringen", description: "Grote print of prikbord met foto's uit de afgelopen jaren.", category: "decoratie", unit: "stuk", buy: 45, icon: "Images", qty: q(1, 0), tags: ["jubileum", "herinnering", "foto", "persoonlijk"] },
  { slug: "persoonlijke-banner", name: "Gepersonaliseerde banner (met naam/foto)", description: "Bedrukte banner met naam, jaartal of foto.", category: "decoratie", unit: "stuk", buy: 29, icon: "Flag", qty: q(1, 0), tags: ["jubileum", "verjaardag", "persoonlijk"] },
  { slug: "genderreveal", name: "Gender-reveal item (confettikanon of ballon)", description: "Confettikanon of grote ballon met roze of blauwe vulling.", category: "decoratie", unit: "stuk", buy: 15, icon: "Baby", qty: q(1, 0), tags: ["babyshower", "genderreveal", "baby"] },
  { slug: "cadeautafel", name: "Cadeautafel met kaartenbox", description: "Aangeklede tafel met box of brievenbus voor kaarten en enveloppen.", category: "decoratie", unit: "set", buy: 20, rent: 15, icon: "Gift", qty: q(1, 0), tags: ["cadeau", "verjaardag", "bruiloft", "kaarten"] },

  /* ---------------- Verlichting ---------------- */
  { slug: "lichtsnoer", name: "Prikkabel / lichtsnoer buiten (10 m, LED)", description: "Sfeervol LED-lichtsnoer met grote lampjes, geschikt voor buiten.", category: "verlichting", unit: "stuk", buy: 30, rent: 12, icon: "Lightbulb", qty: q(2, 0.05, { max: 10 }), tags: ["licht", "tuin", "buiten", "sfeer"], alt: "lichtsnoer" },
  { slug: "lichtgordijn", name: "Lichtgordijn (LED, 3 × 3 m)", description: "Gordijn van lichtjes als achtergrond of fotowand.", category: "verlichting", unit: "stuk", buy: 25, icon: "Sparkle", qty: q(1, 0), tags: ["licht", "fotowand", "sfeer"] },
  { slug: "lampionnen", name: "Lampionnen (set 10)", description: "Papieren lampionnen, eventueel met LED-lampje.", category: "verlichting", unit: "set", buy: 15, icon: "Lamp", qty: q(1, 0.02, { max: 4 }), tags: ["licht", "tuin", "zomer", "lampion"], alt: "lichtsnoer" },
  { slug: "solar-lantaarns", name: "Solar-lantaarns voor pad en tuin (set 6)", description: "Lantaarns op zonne-energie om paden te markeren.", category: "verlichting", unit: "set", buy: 22, icon: "Lamp", qty: q(1, 0.02, { max: 3 }), tags: ["licht", "tuin", "buiten"] },
  { slug: "kerstverlichting", name: "Kerstverlichting (LED, 15 m)", description: "Warm witte kerstverlichting voor boom of gevel.", category: "verlichting", unit: "stuk", buy: 25, icon: "Sparkle", qty: q(2, 0.02, { max: 6 }), tags: ["kerst", "winter", "licht"] },
  { slug: "waxinelichtjes", name: "Waxinelichtjes + glazen houders (set 24)", description: "Klassieke sfeerverlichting op tafel.", category: "verlichting", unit: "set", buy: 14, icon: "Flame", qty: q(0, 0.03, { min: 1 }), tags: ["licht", "tafel", "sfeer", "kaars"] },
  { slug: "led-kaarsen", name: "LED-kaarsen (set 12, op batterij)", description: "Veilig alternatief voor echte kaarsen, ideaal in tenten en bij kinderen.", category: "verlichting", unit: "set", buy: 18, icon: "FlameKindling", qty: q(0, 0.03, { min: 1 }), tags: ["licht", "kaars", "veilig"], tier: "comfort" },
  { slug: "bouwlamp", name: "Werklamp / bouwlamp (LED) voor opbouw", description: "Fel licht voor opbouwen en opruimen in het donker.", category: "verlichting", unit: "stuk", buy: 25, rent: 10, icon: "Flashlight", qty: q(1, 0), tags: ["praktisch", "opbouw", "licht"] },
  { slug: "discolamp", name: "Disco- / partylicht (LED-effect)", description: "Gekleurd lichteffect voor op de dansvloer.", category: "verlichting", unit: "stuk", buy: 35, rent: 20, icon: "Disc3", qty: q(1, 0.01, { max: 3 }), tags: ["disco", "dansen", "licht", "80s", "feest"] },

  /* ---------------- Meubilair ---------------- */
  { slug: "klaptafel", name: "Klaptafel (180 × 75 cm, 6–8 personen)", description: "Stevige klaptafel; reken met 6 personen per tafel voor diner.", category: "meubilair", unit: "stuk", buy: 55, rent: 8, icon: "Table", qty: q(0, 0.125, { min: 1 }), tags: ["tafel", "zitten", "diner"] },
  { slug: "klapstoel", name: "Klapstoel", description: "Reken op een zitplaats voor ongeveer 80% van de gasten bij een staand feest, 100% bij diner.", category: "meubilair", unit: "stuk", buy: 15, rent: 2, icon: "Armchair", qty: q(0, 0.8, { min: 4 }), tags: ["stoel", "zitten"] },
  { slug: "biertafelset", name: "Biertafelset (tafel + 2 banken, 8 personen)", description: "Klassieke festivalset, snel op te zetten in tuin of tent.", category: "meubilair", unit: "set", buy: 120, rent: 15, icon: "Table2", qty: q(0, 0.1, { min: 1 }), tags: ["tafel", "tuin", "buurt", "buiten", "hollands", "bbq"] },
  { slug: "statafel", name: "Statafel met rok", description: "Ronde statafel (ca. 80 cm) inclusief stretchrok.", category: "meubilair", unit: "stuk", buy: 75, rent: 12, icon: "CircleDot", qty: q(1, 0.06, { max: 10 }), tags: ["staan", "borrel", "receptie"] },
  { slug: "loungeset", name: "Loungehoek (bank + poefen + bijzettafel)", description: "Comfortabele zithoek voor een ontspannen sfeer.", category: "meubilair", unit: "set", rent: 85, icon: "Sofa", qty: q(1, 0.01, { max: 3 }), tags: ["lounge", "comfort", "tuin"], tier: "premium" },
  { slug: "bar-meubel", name: "Bar / tapmeubel (mobiel)", description: "Mobiele bar als centrale plek voor drankjes.", category: "meubilair", unit: "stuk", rent: 60, icon: "Beer", qty: q(1, 0), tags: ["bar", "drank", "buurt", "tuin"], tier: "comfort" },
  { slug: "tuinset", name: "Tuinset (bestaand of geleend)", description: "Gebruik zoveel mogelijk eigen tuinmeubilair of leen bij buren.", category: "meubilair", unit: "set", buy: 0, icon: "Armchair", qty: q(1, 0), tags: ["tuin", "zelf"] },
  { slug: "kindertafel", name: "Kindertafel + stoeltjes (set 6)", description: "Lage tafel met stoeltjes voor de jongste gasten.", category: "meubilair", unit: "set", rent: 15, buy: 70, icon: "Baby", qty: q(0, 0.16, { min: 1 }), tags: ["kinderen", "kinderfeest"] },
  { slug: "dansvloer", name: "Dansvloer (modulair, per m²)", description: "Vlakke dansvloer op gras of in een tent.", category: "meubilair", unit: "meter", rent: 9, icon: "Grid3x3", qty: q(9, 0.3, { roundTo: 3 }), tags: ["dansen", "bruiloft", "tent"], tier: "premium" },

  /* ---------------- Catering ---------------- */
  { slug: "bbq-vlees", name: "BBQ-vleespakket (per persoon)", description: "Ca. 250–300 g vlees per persoon (worst, saté, hamburger, kip).", category: "catering", unit: "persoon", buy: 7.5, icon: "Beef", qty: q(0, 1), tags: ["bbq", "vlees", "zomer", "tuin"], alt: "bbq-pakket" },
  { slug: "bbq-vega", name: "Vegetarisch BBQ-pakket (per persoon)", description: "Groenteburger, halloumi, maiskolf en gegrilde groente.", category: "catering", unit: "persoon", buy: 6.5, icon: "Carrot", qty: q(0, 0.25, { min: 2 }), tags: ["bbq", "vegetarisch", "vega", "zomer"] },
  { slug: "bbq-catering", name: "BBQ-catering met kok (per persoon)", description: "Cateraar verzorgt vlees, salades en het bakken (offerte opvragen).", category: "catering", unit: "persoon", buy: 22, icon: "ChefHat", qty: q(0, 1), tags: ["bbq", "catering", "zomer"], alt: "bbq-pakket", tier: "premium" },
  { slug: "barbecue", name: "Barbecue (houtskool of gas)", description: "Reken met één grote barbecue per 25 gasten.", category: "catering", unit: "stuk", buy: 129, rent: 35, icon: "Flame", qty: q(0, 0.04, { min: 1 }), tags: ["bbq", "zomer", "tuin"] },
  { slug: "houtskool", name: "Houtskool / briketten (zak 10 kg)", description: "Ca. 1 zak per 15 personen; gas is een alternatief.", category: "catering", unit: "pak", buy: 12, icon: "Flame", qty: q(0, 0.07, { min: 1 }), tags: ["bbq"] },
  { slug: "salades-brood", name: "Salades, stokbrood en sauzen (per persoon)", description: "Bijgerechten bij BBQ of buffet.", category: "catering", unit: "persoon", buy: 4, icon: "Salad", qty: q(0, 1), tags: ["bbq", "buffet", "eten"] },
  { slug: "hapjes", name: "Borrelhapjes (per persoon)", description: "Kaas, worst, nootjes, dips en groente (ca. 6–8 hapjes per persoon).", category: "catering", unit: "persoon", buy: 4.5, icon: "Cookie", qty: q(0, 1), tags: ["borrel", "hapjes", "receptie"], alt: "hapjes" },
  { slug: "bittergarnituur", name: "Bittergarnituur (bitterballen, kaassoufflés; per persoon)", description: "Warme Hollandse snacks, ca. 5 stuks per persoon.", category: "catering", unit: "persoon", buy: 3.5, icon: "Drumstick", qty: q(0, 1), tags: ["hollands", "borrel", "hapjes", "snacks"], alt: "hapjes" },
  { slug: "frituurpan", name: "Friteuse (groot, voor bittergarnituur)", description: "Grote friteuse voor warme snacks; buiten gebruiken.", category: "catering", unit: "stuk", buy: 60, rent: 25, icon: "CookingPot", qty: q(1, 0.01, { max: 2 }), tags: ["hollands", "snacks"] },
  { slug: "buffet", name: "Lopend buffet (per persoon)", description: "Warm en koud buffet door een cateraar (indicatie, offerte opvragen).", category: "catering", unit: "persoon", buy: 25, icon: "ChefHat", qty: q(0, 1), tags: ["buffet", "diner", "catering", "bruiloft", "jubileum"], alt: "diner", tier: "premium" },
  { slug: "foodtruck", name: "Foodtruck (vanaf ca. 50 personen, per persoon)", description: "Foodtruck op locatie, prijs per persoon met minimumafname.", category: "catering", unit: "persoon", buy: 17.5, icon: "Truck", qty: q(0, 1, { min: 40 }), tags: ["catering", "buurt", "bruiloft"], alt: "diner", tier: "premium" },
  { slug: "zelf-koken", name: "Zelf koken: boodschappen hoofdgerecht (per persoon)", description: "Boodschappen voor een zelfgekookt hoofdgerecht (bv. stamppot, pasta).", category: "catering", unit: "persoon", buy: 6, icon: "CookingPot", qty: q(0, 1), tags: ["diner", "zelf", "hollands", "stamppot"], alt: "diner" },
  { slug: "taart", name: "Taart (ca. 12 punten)", description: "Taart van de bakker; 1 taart per 12 gasten.", category: "catering", unit: "stuk", buy: 32, icon: "Cake", qty: q(0, 0.084, { min: 1 }), tags: ["taart", "verjaardag", "jubileum", "babyshower"] },
  { slug: "bruidstaart", name: "Bruidstaart (per persoon)", description: "Etagetaart van een taartenmaker; prijs per punt.", category: "catering", unit: "persoon", buy: 5, icon: "CakeSlice", qty: q(0, 1), tags: ["bruiloft", "taart"], tier: "premium" },
  { slug: "gebak", name: "Gebak / petitfours (per persoon)", description: "Gebak bij de koffie, 1–2 stuks per persoon.", category: "catering", unit: "persoon", buy: 2.75, icon: "CakeSlice", qty: q(0, 1), tags: ["gebak", "koffie", "verjaardag", "jubileum"] },
  { slug: "snoep", name: "Snoep en chips (per kind)", description: "Snoepbakjes, chips en popcorn.", category: "catering", unit: "persoon", buy: 2, icon: "Candy", qty: q(0, 1), tags: ["kinderen", "snoep", "traktatie"] },
  { slug: "traktaties", name: "Traktaties / kindvriendelijke lunch (per kind)", description: "Pannenkoeken, poffertjes of een broodje knakworst.", category: "catering", unit: "persoon", buy: 3.5, icon: "Sandwich", qty: q(0, 1), tags: ["kinderen", "lunch", "kinderfeest"] },
  { slug: "kerstdiner", name: "Kerstdiner (boodschappen 3 gangen, per persoon)", description: "Voor-, hoofd- en nagerecht; zelf bereiden of gourmet.", category: "catering", unit: "persoon", buy: 18, icon: "ChefHat", qty: q(0, 1), tags: ["kerst", "diner", "winter"], alt: "diner" },
  { slug: "gourmetset", name: "Gourmetstel (8 personen)", description: "Klassiek winters samen eten; 1 set per 8 personen.", category: "catering", unit: "stuk", buy: 45, rent: 12, icon: "CookingPot", qty: q(0, 0.125, { min: 1 }), tags: ["gourmet", "kerst", "winter", "diner"] },
  { slug: "soep", name: "Soep of chili uit grote pan (per persoon)", description: "Warme maaltijd voor buiten in de winter (erwtensoep, chili).", category: "catering", unit: "persoon", buy: 3, icon: "Soup", qty: q(0, 1), tags: ["winter", "hollands", "erwtensoep", "warm"] },
  { slug: "ijs", name: "IJsblokjes (zak 2 kg)", description: "Ca. 1 kg per 4 gasten bij warm weer.", category: "dranken", unit: "pak", buy: 2.5, icon: "IceCreamCone", qty: q(1, 0.15, { min: 2 }), tags: ["zomer", "drank", "koelen"] },

  /* ---------------- Servies & bestek ---------------- */
  { slug: "borden-herbruikbaar", name: "Borden (huur, per stuk)", description: "Porseleinen dinerborden; huren scheelt afwas thuis.", category: "servies", unit: "stuk", rent: 0.45, icon: "Circle", qty: q(0, 1.5, { roundTo: 10 }), tags: ["servies", "borden"], alt: "borden" },
  { slug: "borden-bio", name: "Composteerbare borden (pak 50)", description: "Stevige wegwerpborden van palmblad of suikerriet.", category: "servies", unit: "pak", buy: 14, icon: "Leaf", qty: q(0, 0.04, { min: 1 }), tags: ["servies", "borden", "wegwerp", "duurzaam"], alt: "borden" },
  { slug: "bestek-huur", name: "Bestekset (huur, mes/vork/lepel)", description: "Gehuurd bestek, vuil terugbrengen mag vaak.", category: "servies", unit: "set", rent: 0.6, icon: "Utensils", qty: q(0, 1.1, { roundTo: 10 }), tags: ["bestek", "servies"], alt: "bestek" },
  { slug: "bestek-bio", name: "Houten wegwerpbestek (pak 100)", description: "Composteerbaar bestek van berkenhout.", category: "servies", unit: "pak", buy: 9, icon: "Utensils", qty: q(0, 0.03, { min: 1 }), tags: ["bestek", "wegwerp", "duurzaam"], alt: "bestek" },
  { slug: "glazen-huur", name: "Glazen (huur, krat 25)", description: "Wijn-, bier- of frisglazen in kratten; ca. 3 glazen per gast.", category: "servies", unit: "set", rent: 6, icon: "GlassWater", qty: q(0, 0.12, { min: 1 }), tags: ["glazen", "drank"], alt: "glazen" },
  { slug: "bekers-herbruikbaar", name: "Herbruikbare kunststof bekers (set 50)", description: "Onbreekbare bekers, ideaal buiten en bij kinderen.", category: "servies", unit: "set", buy: 22, icon: "CupSoda", qty: q(0, 0.04, { min: 1 }), tags: ["glazen", "bekers", "kinderen", "buiten"], alt: "glazen" },
  { slug: "feestservies", name: "Feestservies in thema (borden, bekers, servetten; set 8)", description: "Gekleurd of bedrukt papieren servies passend bij het thema.", category: "servies", unit: "set", buy: 12, icon: "PartyPopper", qty: q(0, 0.125, { min: 1 }), tags: ["servies", "thema", "verjaardag", "kinderen", "babyshower"], alt: "borden" },
  { slug: "kerstservies", name: "Kerstservies / gedekte tafel (per couvert, huur)", description: "Bord, glas, bestek en servet in kerstsfeer.", category: "servies", unit: "persoon", rent: 2.5, icon: "Utensils", qty: q(0, 1), tags: ["kerst", "servies", "diner"] },
  { slug: "servetten", name: "Servetten (pak 50)", description: "Papieren servetten, ca. 2–3 per gast.", category: "servies", unit: "pak", buy: 4, icon: "Layers", qty: q(0, 0.05, { min: 1 }), tags: ["servetten", "tafel"] },
  { slug: "koffieservies", name: "Koffie- en theeservies (huur, per persoon)", description: "Kop, schotel en lepeltje.", category: "servies", unit: "persoon", rent: 0.5, icon: "Coffee", qty: q(0, 1), tags: ["koffie", "jubileum", "receptie"] },
  { slug: "serveerschalen", name: "Serveerschalen en -bestek (set)", description: "Schalen, tangen en scheplepels voor buffet of BBQ.", category: "servies", unit: "set", buy: 25, rent: 8, icon: "Soup", qty: q(1, 0.02, { max: 4 }), tags: ["buffet", "bbq", "servies"] },

  /* ---------------- Dranken ---------------- */
  { slug: "frisdrank", name: "Frisdrank en water (liter)", description: "Reken op ca. 1 liter per persoon voor een middag/avond, meer bij warmte.", category: "dranken", unit: "liter", buy: 1.4, icon: "CupSoda", qty: q(0, 1, { roundTo: 6 }), tags: ["drank", "fris"] },
  { slug: "bier", name: "Bier (fust 20 L of kratten, per liter)", description: "Ca. 0,8 liter per volwassen gast. Een fust vraagt een tap.", category: "dranken", unit: "liter", buy: 3.5, icon: "Beer", qty: q(0, 0.8, { roundTo: 5 }), tags: ["drank", "bier", "alcohol"] },
  { slug: "biertap", name: "Biertap (huur)", description: "Tapinstallatie voor fusten; vaak gratis bij afname van fusten.", category: "dranken", unit: "stuk", rent: 30, icon: "Beer", qty: q(1, 0), tags: ["bier", "tap", "bar"] },
  { slug: "wijn", name: "Wijn (fles 0,75 L)", description: "Ca. 1 fles per 3 gasten.", category: "dranken", unit: "stuk", buy: 7, icon: "Wine", qty: q(0, 0.33, { roundTo: 6 }), tags: ["drank", "wijn", "alcohol"] },
  { slug: "bubbels", name: "Mousserende wijn voor de toost (fles)", description: "1 fles voor ca. 6 glazen om te proosten.", category: "dranken", unit: "stuk", buy: 9, icon: "Wine", qty: q(0, 0.17, { min: 1, roundTo: 6 }), tags: ["toost", "bruiloft", "jubileum", "oud en nieuw"] },
  { slug: "mocktails", name: "Mocktail- en limonadebar (ingrediënten)", description: "Siropen, vers fruit en munt voor alcoholvrije cocktails.", category: "dranken", unit: "set", buy: 25, icon: "Citrus", qty: q(1, 0.02, { max: 4 }), tags: ["drank", "alcoholvrij", "babyshower", "kinderen", "zomer"] },
  { slug: "warme-dranken", name: "Warme dranken (koffie, thee, chocomel; per persoon)", description: "Ca. 2 kopjes per persoon.", category: "dranken", unit: "persoon", buy: 1, icon: "Coffee", qty: q(0, 1), tags: ["koffie", "thee", "winter", "warm"] },
  { slug: "gluhwein", name: "Glühwein of warme chocomel (liter)", description: "Ca. 0,4 liter per gast op een winteravond.", category: "dranken", unit: "liter", buy: 6, icon: "Wine", qty: q(0, 0.4, { min: 2 }), tags: ["winter", "kerst", "warm"] },
  { slug: "koffiezetapparaat", name: "Koffiezetter / percolator (huur)", description: "Percolator voor 40–100 kopjes.", category: "dranken", unit: "stuk", rent: 15, icon: "Coffee", qty: q(0, 0.015, { min: 1 }), tags: ["koffie", "warm", "jubileum"] },
  { slug: "koelkast-huur", name: "Koelkast of koelaanhanger (huur)", description: "Extra koelcapaciteit voor drank en eten.", category: "dranken", unit: "stuk", rent: 45, icon: "Refrigerator", qty: q(1, 0.01, { max: 3 }), tags: ["koelen", "drank"], alt: "koeling" },
  { slug: "koelbox", name: "Koelboxen met koelelementen", description: "Gebruik eigen koelboxen of leen ze; vul aan met ijs.", category: "dranken", unit: "stuk", buy: 30, icon: "Box", qty: q(1, 0.04, { max: 6 }), tags: ["koelen", "drank", "buiten"], alt: "koeling" },

  /* ---------------- Entertainment ---------------- */
  { slug: "fotowand", name: "Fotowand / photobooth-achtergrond", description: "Achtergrond met props voor leuke groepsfoto's.", category: "entertainment", unit: "set", buy: 35, rent: 25, icon: "Camera", qty: q(1, 0), tags: ["foto", "fotowand", "thema", "babyshower"], alt: "foto" },
  { slug: "photobooth", name: "Photobooth met printer (huur, avond)", description: "Professionele fotobooth met directe afdrukken.", category: "entertainment", unit: "dagdeel", rent: 295, icon: "Aperture", qty: q(1, 0), tags: ["foto", "bruiloft", "jubileum"], alt: "foto", tier: "premium" },
  { slug: "polaroid", name: "Instantcamera + filmpakken", description: "Gasten maken zelf foto's voor in het gastenboek.", category: "entertainment", unit: "set", buy: 75, icon: "Camera", qty: q(1, 0), tags: ["foto", "gastenboek", "herinnering"], alt: "foto", tier: "comfort" },
  { slug: "gastenboek", name: "Gastenboek + pennen", description: "Laat gasten een boodschap achterlaten.", category: "entertainment", unit: "stuk", buy: 18, icon: "BookOpen", qty: q(1, 0), tags: ["bruiloft", "jubileum", "herinnering"] },
  { slug: "verkleedkist", name: "Verkleedaccessoires (set voor 10)", description: "Hoedjes, brillen, boa's en props passend bij het thema.", category: "entertainment", unit: "set", buy: 20, icon: "Shirt", qty: q(0, 0.1, { min: 1 }), tags: ["thema", "verkleden", "80s", "halloween", "fotowand"] },
  { slug: "uitdeelcadeautjes", name: "Uitdeelcadeautjes (per kind)", description: "Kleine cadeautjes voor mee naar huis.", category: "entertainment", unit: "persoon", buy: 2.5, icon: "Gift", qty: q(0, 1), tags: ["kinderen", "kinderfeest", "cadeau"] },
  { slug: "springkussen", name: "Springkussen (huur, dag)", description: "Populaire attractie; houd rekening met ruimte en stroom.", category: "entertainment", unit: "dagdeel", rent: 110, icon: "Castle", qty: q(1, 0), tags: ["kinderen", "buurt", "springkussen"], tier: "comfort" },
  { slug: "schminken", name: "Schminkset (of schminker inhuren)", description: "Schminkpalet met kwastjes en voorbeeldkaarten.", category: "entertainment", unit: "set", buy: 25, icon: "Palette", qty: q(1, 0), tags: ["kinderen", "schminken"] },
  { slug: "goochelaar", name: "Kinderentertainer / goochelaar (optreden)", description: "Een uur vermaak door een professionele entertainer (indicatie).", category: "entertainment", unit: "stuk", buy: 225, icon: "Wand", qty: q(1, 0), tags: ["kinderen", "show", "entertainer"], tier: "premium" },
  { slug: "kerstcadeautjes", name: "Kerstcadeautjes / lootjes (per persoon)", description: "Budget per persoon voor lootjes of een kleine attentie.", category: "entertainment", unit: "persoon", buy: 10, icon: "Gift", qty: q(0, 1), tags: ["kerst", "cadeau", "lootjes"] },
  { slug: "uitnodigingen", name: "Uitnodigingen (gedrukt, set 25)", description: "Gedrukte kaarten; digitaal uitnodigen is gratis.", category: "entertainment", unit: "set", buy: 22, icon: "Mail", qty: q(0, 0.04, { min: 1 }), tags: ["uitnodiging", "kaart", "babyshower", "bruiloft"] },

  /* ---------------- Geluid & muziek ---------------- */
  { slug: "bluetooth-speaker", name: "Bluetooth-speaker (krachtig, accu)", description: "Voor achtergrondmuziek tot ca. 40 gasten.", category: "geluid", unit: "stuk", buy: 120, rent: 25, icon: "Speaker", qty: q(1, 0), tags: ["muziek", "geluid", "playlist"], alt: "geluid" },
  { slug: "geluidsset", name: "Geluidsset (2 speakers + mixer, huur)", description: "Voldoende voor 50–150 gasten, inclusief kabels.", category: "geluid", unit: "set", rent: 75, icon: "AudioLines", qty: q(1, 0), tags: ["muziek", "geluid", "dansen", "buurt"], alt: "geluid", tier: "comfort" },
  { slug: "microfoon", name: "Draadloze microfoon (huur)", description: "Voor speeches, quiz of welkomstwoord.", category: "geluid", unit: "stuk", rent: 20, icon: "Mic", qty: q(1, 0), tags: ["speech", "microfoon", "quiz", "bruiloft", "jubileum"] },
  { slug: "dj", name: "DJ (avond, indicatie)", description: "DJ inclusief eigen geluid en licht; prijs varieert per regio en duur.", category: "geluid", unit: "dagdeel", buy: 450, icon: "Disc3", qty: q(1, 0), tags: ["dj", "dansen", "muziek", "bruiloft"], alt: "geluid", tier: "premium" },
  { slug: "karaoke", name: "Karaokeset (huur)", description: "Karaokesysteem met 2 microfoons en scherm.", category: "geluid", unit: "set", rent: 65, icon: "MicVocal", qty: q(1, 0), tags: ["karaoke", "zingen", "hollands", "80s"], tier: "comfort" },
  { slug: "playlist", name: "Playlist samenstellen (zelf)", description: "Gratis: maak een playlist per fase (ontvangst, eten, feest).", category: "geluid", unit: "stuk", buy: 0, icon: "ListMusic", qty: q(1, 0), tags: ["muziek", "playlist", "zelf"] },

  /* ---------------- Partytenten ---------------- */
  { slug: "partytent-3x6", name: "Partytent 3 × 6 m", description: "Voor ca. 15–20 zittende gasten.", category: "tenten", unit: "stuk", buy: 180, rent: 75, icon: "Tent", qty: q(0, 0.05, { min: 1 }), tags: ["tent", "regen", "buiten", "tuin"], alt: "tent" },
  { slug: "partytent-6x12", name: "Professionele partytent 6 × 12 m (incl. opbouw)", description: "Voor ca. 60–70 zittende gasten; opbouw door verhuurder.", category: "tenten", unit: "stuk", rent: 450, icon: "Tent", qty: q(0, 0.015, { min: 1 }), tags: ["tent", "regen", "buiten", "groot", "bruiloft", "buurt"], alt: "tent", tier: "premium" },
  { slug: "schaduwdoek", name: "Schaduwdoek / parasol (groot)", description: "Schaduw op zonnige dagen.", category: "tenten", unit: "stuk", buy: 60, rent: 20, icon: "Umbrella", qty: q(1, 0.03, { max: 4 }), tags: ["zon", "zomer", "buiten"] },
  { slug: "tentzijwanden", name: "Zijwanden voor partytent (set)", description: "Dichte of raamwanden tegen wind en kou.", category: "tenten", unit: "set", buy: 60, rent: 25, icon: "PanelsTopLeft", qty: q(1, 0.02, { max: 3 }), tags: ["tent", "winter", "wind"] },

  /* ---------------- Verwarming ---------------- */
  { slug: "terrasverwarmer", name: "Terrasverwarmer (gas, incl. fles)", description: "Reken met 1 heater per 10–12 gasten.", category: "verwarming", unit: "stuk", buy: 150, rent: 35, icon: "Heater", qty: q(0, 0.09, { min: 1 }), tags: ["warmte", "winter", "buiten"], alt: "verwarming" },
  { slug: "vuurkorf", name: "Vuurkorf / vuurschaal + hout", description: "Gezellig vuur; let op lokale regels en windrichting.", category: "verwarming", unit: "stuk", buy: 70, rent: 25, icon: "Flame", qty: q(1, 0.02, { max: 3 }), tags: ["warmte", "winter", "vuur", "tuin"], alt: "verwarming" },
  { slug: "dekens", name: "Fleecedekens / plaids", description: "Voor ca. 1 op de 3 gasten.", category: "verwarming", unit: "stuk", buy: 8, rent: 2.5, icon: "BedDouble", qty: q(0, 0.33, { min: 2 }), tags: ["warmte", "winter", "deken"] },
  { slug: "elektrische-heater", name: "Elektrische heater (binnen / tent)", description: "Infraroodheater voor in tent of overkapping; vraagt stevige stroomgroep.", category: "verwarming", unit: "stuk", rent: 30, buy: 90, icon: "Heater", qty: q(0, 0.06, { min: 1 }), tags: ["warmte", "winter", "tent"], alt: "verwarming" },

  /* ---------------- Spelletjes ---------------- */
  { slug: "buitenspellen", name: "Buitenspellen (kubb, jeu de boules, cornhole)", description: "Spellen voor in de tuin of op het grasveld.", category: "spelletjes", unit: "set", buy: 35, rent: 15, icon: "Target", qty: q(1, 0.02, { max: 3 }), tags: ["spel", "tuin", "buurt", "buiten"] },
  { slug: "kinderspellen", name: "Kinderspellenpakket (stoelendans, zaklopen, spijkerpoepen)", description: "Klassieke kinderspellen met prijsjes.", category: "spelletjes", unit: "set", buy: 20, icon: "Puzzle", qty: q(1, 0), tags: ["kinderen", "spel", "kinderfeest", "hollands"] },
  { slug: "knutselmateriaal", name: "Knutselmateriaal (per kind)", description: "Papier, stiften, stickers, lijm en een knutselproject.", category: "spelletjes", unit: "persoon", buy: 3, icon: "Scissors", qty: q(0, 1), tags: ["kinderen", "knutselen"] },
  { slug: "pinata", name: "Piñata + stok", description: "Hoogtepunt van elk kinderfeest.", category: "spelletjes", unit: "stuk", buy: 22, icon: "Star", qty: q(1, 0), tags: ["kinderen", "pinata", "tropisch"] },
  { slug: "speurtocht", name: "Speurtocht / vossenjacht (pakket)", description: "Kant-en-klare tocht met opdrachten en kaart.", category: "spelletjes", unit: "set", buy: 15, icon: "Map", qty: q(1, 0), tags: ["kinderen", "buurt", "speurtocht"] },
  { slug: "quiz", name: "Pubquiz / persoonlijke quiz (zelf maken)", description: "Quiz met vragen over de jarige, het stel of het thema.", category: "spelletjes", unit: "stuk", buy: 0, icon: "CircleHelp", qty: q(1, 0), tags: ["quiz", "jubileum", "verjaardag", "thema"] },
  { slug: "babyshowerspellen", name: "Babyshower-spellenset", description: "Raad-de-buikomvang, babyfoto-quiz en voorspellingskaarten.", category: "spelletjes", unit: "set", buy: 15, icon: "Baby", qty: q(1, 0), tags: ["babyshower", "spel", "baby"] },
  { slug: "sjoelbak", name: "Sjoelbak", description: "Hollands klassiek spel; ook leuk als toernooi.", category: "spelletjes", unit: "stuk", buy: 75, rent: 15, icon: "RectangleHorizontal", qty: q(1, 0.02, { max: 3 }), tags: ["hollands", "spel", "oudhollands"] },
  { slug: "oudhollandse-spellen", name: "Oudhollandse spellen (koekhappen, blikgooien, touwtrekken)", description: "Set voor een spelcircuit voor alle leeftijden.", category: "spelletjes", unit: "set", buy: 30, rent: 45, icon: "Trophy", qty: q(1, 0), tags: ["hollands", "buurt", "koningsdag", "spel"] },

  /* ---------------- Praktisch ---------------- */
  { slug: "vuilniszakken", name: "Vuilniszakken (rol 20, 60 L)", description: "Reken met 1 zak per 4–5 gasten, plus aparte zakken voor plastic en glas.", category: "praktisch", unit: "rol", buy: 4, icon: "Trash2", qty: q(1, 0.02, { max: 6 }), tags: ["afval", "opruimen"] },
  { slug: "afvalbakken", name: "Afvalbakken / -standaards (huur)", description: "Zichtbare afvalpunten voorkomen rommel.", category: "praktisch", unit: "stuk", rent: 5, buy: 20, icon: "Trash", qty: q(1, 0.03, { max: 8 }), tags: ["afval", "buiten"] },
  { slug: "verlengsnoer", name: "Verlengsnoeren en haspels (buiten)", description: "Spatwaterdichte haspel voor licht, muziek en koeling.", category: "praktisch", unit: "stuk", buy: 25, icon: "Cable", qty: q(2, 0.02, { max: 5 }), tags: ["stroom", "buiten", "opbouw"] },
  { slug: "ehbo", name: "EHBO-set", description: "Pleisters, ontsmetting, koelpack en brandzalf.", category: "praktisch", unit: "stuk", buy: 15, icon: "Cross", qty: q(1, 0), tags: ["veiligheid"] },
  { slug: "brandblusser", name: "Brandblusser / blusdeken", description: "Verplicht verstandig bij BBQ, vuurkorf of gas.", category: "praktisch", unit: "stuk", buy: 30, icon: "FireExtinguisher", qty: q(1, 0), tags: ["veiligheid", "bbq", "vuur", "gas"] },
  { slug: "keukenrol", name: "Keukenrollen en schoonmaakspullen", description: "Keukenpapier, doekjes, afwasmiddel en sopemmer.", category: "praktisch", unit: "set", buy: 10, icon: "Sparkles", qty: q(1, 0.01, { max: 3 }), tags: ["schoonmaak", "opruimen"] },
  { slug: "dixi", name: "Mobiel toilet (huur)", description: "Vanaf ca. 50 gasten buiten aan te raden.", category: "praktisch", unit: "stuk", rent: 95, icon: "Toilet", qty: q(0, 0.01, { min: 1 }), tags: ["toilet", "buiten", "groot", "buurt"] },
  { slug: "bewegwijzering", name: "Bewegwijzering en parkeerbordjes", description: "Bordjes naar ingang, toilet en parkeerplek.", category: "praktisch", unit: "set", buy: 12, icon: "Signpost", qty: q(1, 0), tags: ["bord", "buurt", "bruiloft"] },
  { slug: "vergunning", name: "Evenementenvergunning / melding gemeente", description: "Bij feesten op straat of openbare grond. Kosten verschillen per gemeente.", category: "praktisch", unit: "stuk", buy: 0, icon: "FileCheck", qty: q(1, 0), tags: ["buurt", "straat", "vergunning"] },
  { slug: "tape-tie-wraps", name: "Ophangmateriaal (tape, tie-wraps, haakjes)", description: "Onmisbaar voor decoratie en verlichting.", category: "praktisch", unit: "set", buy: 10, icon: "Paperclip", qty: q(1, 0), tags: ["opbouw", "decoratie"] },
  { slug: "regencapes", name: "Regenponcho's (set 10)", description: "Voor als het toch gaat regenen.", category: "praktisch", unit: "set", buy: 8, icon: "CloudRain", qty: q(1, 0), tags: ["regen", "buiten"] },
];

export const ARTICLES: Article[] = DEFS.map((d) => ({
  slug: d.slug,
  name: d.name,
  description: d.description,
  category: d.category,
  unit: d.unit,
  buyPrice: d.buy ?? null,
  rentPrice: d.rent ?? null,
  priceStatus: "indicatief",
  supplierName: null,
  supplierUrl: null,
  imageUrl: null,
  icon: d.icon,
  qty: d.qty,
  tags: d.tags ?? [],
  altGroup: d.alt ?? null,
  tier: d.tier ?? "basis",
}));
