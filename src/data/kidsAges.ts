/**
 * Kinderfeestjes per leeftijd (8 dec 2026): /kinderfeestjes/<slug>.
 * Per leeftijdsgroep een programma, spelletjes en tips; de passende thema's komen uit kidsThemeMeta.
 */
export interface KidsAgePage {
  slug: string;
  min: number;
  max: number;
  title: string;
  h1: string;
  description: string;
  intro: string;
  /** Hoe lang het feest het best kan duren en hoeveel kinderen. */
  facts: { duration: string; kids: string; helpers: string };
  /** Een voorbeeldprogramma. */
  program: { time: string; what: string }[];
  /** search: zoekwoord voor het materiaal (fotootje en winkelknoppen). */
  games: { name: string; how: string; search?: string }[];
  tips: string[];
  faq: { q: string; a: string }[];
  photo: { id: string; alt: string };
}

export const KIDS_AGES: KidsAgePage[] = [
  {
    slug: "2-3-jaar",
    min: 2,
    max: 3,
    title: "Kinderfeestje 2 of 3 jaar: programma, spelletjes en tips",
    h1: "Kinderfeestje voor 2 en 3 jaar",
    description: "Een kinderfeestje voor een peuter van 2 of 3 jaar? Een kort programma, rustige spelletjes, makkelijke traktaties en thema's die passen.",
    intro: "Peuters vinden een feestje spannend, maar ook snel te druk. Houd het kort, vertrouwd en overzichtelijk: een paar vriendjes, ouders erbij en vooral vrij spelen. Een thema is leuk voor de foto's, maar de jarige geniet vooral van taart en cadeautjes.",
    facts: { duration: "1 tot 1,5 uur", kids: "3 tot 6 kinderen", helpers: "Ouders blijven er meestal bij" },
    program: [
      { time: "0:00", what: "Binnenkomst met vrij spelen: blokken, ballen of een speelkleed" },
      { time: "0:20", what: "Samen zingen en kaarsjes uitblazen, taart of cupcakes" },
      { time: "0:40", what: "Eén rustig spelletje: bellen blazen of ballonnen" },
      { time: "1:00", what: "Cadeautjes uitpakken en een klein uitdeelcadeautje mee" },
    ],
    games: [
      { name: "Bellen blazen", how: "Peuters kunnen er geen genoeg van krijgen. Een bellenblaasmachine doet het werk voor je.", search: "bellenblaasmachine" },
      { name: "Ballonnen in de lucht", how: "Gooi een stel ballonnen omhoog en probeer ze samen in de lucht te houden.", search: "ballonnen 100 stuks" },
      { name: "Dansen met stoppen", how: "Zet een vrolijk liedje op en stop af en toe. Niemand is af, iedereen bevriest even.", search: "bluetooth speaker kinderen" },
      { name: "Schatkist", how: "Laat de kinderen een klein cadeautje uit een doos met papiersnippers vissen.", search: "uitdeelcadeautjes peuters" },
    ],
    tips: ["Plan het feestje na het middagslaapje, bijvoorbeeld van 15.30 tot 17.00 uur.", "Haal kleine en scherpe spullen weg en zet de trap dicht.", "Kies cupcakes of een kleine taart: de meeste peuters eten maar een paar happen.", "Laat ouders weten dat ze erbij mogen blijven."],
    faq: [
      { q: "Hoe lang duurt een feestje voor een 2-jarige?", a: "Een uur tot anderhalf uur is genoeg. Daarna worden peuters moe en wordt het onrustig." },
      { q: "Hoeveel kinderen nodig je uit voor een peuterfeestje?", a: "Drie tot zes kinderen, vaak met hun ouders. Een vuistregel is: leeftijd plus één." },
      { q: "Heeft een peuterfeestje een thema nodig?", a: "Nee, maar het is wel leuk. Kies iets wat je kind nu al herkent, zoals een dier, een tekenfilm of een kleur." },
    ],
    photo: { id: "photo-1516668557604-c8e814fdb184", alt: "Peuter blaast de kaarsjes op de taart uit" },
  },
  {
    slug: "4-5-jaar",
    min: 4,
    max: 5,
    title: "Kinderfeestje 4 of 5 jaar: programma, spelletjes en thema's",
    h1: "Kinderfeestje voor 4 en 5 jaar",
    description: "Een kinderfeestje voor een kleuter van 4 of 5 jaar? Een programma van twee uur, klassieke spelletjes, traktaties en thema's die passen.",
    intro: "Kleuters zijn dol op een thema, verkleden en klassieke spelletjes. Het is vaak het eerste feestje zonder ouders. Met een vast programma en korte spelletjes blijft het gezellig en overzichtelijk.",
    facts: { duration: "1,5 tot 2 uur", kids: "4 tot 8 kinderen", helpers: "1 volwassene per 4 kinderen" },
    program: [
      { time: "0:00", what: "Binnenkomst: kleurplaat of masker kleuren in het thema" },
      { time: "0:20", what: "Eerste spel: stoelendans of stopdans" },
      { time: "0:40", what: "Taart of cupcakes en drinken" },
      { time: "1:00", what: "Speurtocht of schatzoeken in huis of tuin" },
      { time: "1:30", what: "Rustig afsluiten: voorlezen of een kort filmpje, uitdeelcadeautjes" },
    ],
    games: [
      { name: "Stoelendans", how: "Een stoel minder dan kinderen; wie geen stoel heeft, helpt met de muziek.", search: "bluetooth speaker kinderen" },
      { name: "Spijkerpoepen", how: "Een spijker aan een touw om je middel en mikken in een fles. Altijd lachen.", search: "spijkerpoepen spel" },
      { name: "Schatzoeken", how: "Volg plaatjes of pijlen naar de schat. Lezen is nog niet nodig.", search: "schatkist speelgoed" },
      { name: "Zaklopen", how: "Een race in een zak of kussensloop over het gras.", search: "zaklopen zakken kinderen" },
    ],
    tips: ["Houd elk spel kort, ongeveer tien minuten. Stop als het nog leuk is.", "Zorg dat iedereen iets wint, of geef iedereen een stempel per spel.", "Vraag een extra ouder als je meer dan zes kleuters hebt.", "Zet naamstickers op de bekers, dat scheelt verwarring."],
    faq: [
      { q: "Hoe lang duurt een kleuterfeestje?", a: "Anderhalf tot twee uur is ideaal. Plan aan het eind iets rustigs, zodat de kinderen niet overprikkeld naar huis gaan." },
      { q: "Wat zijn leuke spelletjes voor 4 en 5 jaar?", a: "Stoelendans, spijkerpoepen, zaklopen, schatzoeken met plaatjes en stopdans." },
      { q: "Welk thema past bij een kleuter?", a: "Dino's, prinsessen, superhelden, piraten, Paw Patrol en eenhoorns zijn favoriet. Kijk hieronder bij de thema's die passen." },
    ],
    photo: { id: "photo-1614113036347-9f60df80730a", alt: "Vier kinderen spelen met zeepbellen in de tuin" },
  },
  {
    slug: "6-7-jaar",
    min: 6,
    max: 7,
    title: "Kinderfeestje 6 of 7 jaar: programma, spelletjes en thema's",
    h1: "Kinderfeestje voor 6 en 7 jaar",
    description: "Een kinderfeestje voor 6 of 7 jaar organiseren? Een programma van twee uur, spelletjes, een speurtocht, traktaties en populaire thema's.",
    intro: "Rond 6 en 7 jaar willen kinderen vooral actie en samen iets doen. Een speurtocht, een knutselopdracht en een spel in teams zijn favoriet. Vaak is het een klassenfeestje, dus houd rekening met wat meer kinderen.",
    facts: { duration: "2 tot 2,5 uur", kids: "6 tot 10 kinderen", helpers: "1 volwassene per 5 kinderen" },
    program: [
      { time: "0:00", what: "Binnenkomst en knutselen in het thema" },
      { time: "0:30", what: "Speurtocht of spel in teams" },
      { time: "1:15", what: "Taart, drinken en cadeautjes uitpakken" },
      { time: "1:45", what: "Actief afsluitspel, zoals een pinata" },
      { time: "2:00", what: "Uitdeelcadeautjes en ophalen" },
    ],
    games: [
      { name: "Speurtocht", how: "Raadsels of opdrachten op briefjes die naar de schat leiden.", search: "speurtocht kaarten kinderen" },
      { name: "Pinata", how: "Om de beurt slaan met een blinddoek; zorg dat iedereen evenveel snoep krijgt.", search: "pinata kinderfeest" },
      { name: "Levend Stratego of verstoppertje", how: "Buiten in twee teams, met duidelijke grenzen.", search: "levend stratego" },
      { name: "Ballonnen stampen", how: "Een ballon om je enkel en proberen die van anderen kapot te stappen.", search: "ballonnen 100 stuks" },
    ],
    tips: ["Plan één knutselactiviteit en één actief spel; dat is genoeg voor twee uur.", "Verdeel de kinderen bij teamspellen zelf, zo voelt niemand zich buitengesloten.", "Een pinata is leuk, maar maak van tevoren zakjes zodat iedereen evenveel krijgt.", "Leg een plan B klaar voor binnen als het regent."],
    faq: [
      { q: "Wat doe je op een kinderfeestje van 6 jaar?", a: "Knutselen in het thema, een speurtocht, taart en een actief spel zoals een pinata of ballonnen stampen." },
      { q: "Hoeveel kinderen nodig je uit?", a: "Zes tot tien kinderen is goed te doen thuis. Bij een hele klas kies je liever een locatie of extra hulp." },
      { q: "Welke thema's passen bij 6 en 7 jaar?", a: "Minecraft, Pokémon, superhelden, dino's, eenhoorns, ruimte en Super Mario zijn populair." },
    ],
    photo: { id: "photo-1627764940620-90393d0e8c34", alt: "Kinderen houden elkaars handen vast in een kring op het gras" },
  },
  {
    slug: "8-9-jaar",
    min: 8,
    max: 9,
    title: "Kinderfeestje 8 of 9 jaar: programma, spelletjes en thema's",
    h1: "Kinderfeestje voor 8 en 9 jaar",
    description: "Een kinderfeestje voor 8 of 9 jaar? Een programma met een uitdaging, spelletjes in teams, escape room thuis, traktaties en thema's die passen.",
    intro: "Kinderen van 8 en 9 houden van een uitdaging: een escape room, een spel met punten of een survivaltocht. Ze willen meer zelf doen en minder 'kinderachtig'. Een stoer of creatief thema werkt het best.",
    facts: { duration: "2,5 tot 3 uur", kids: "6 tot 12 kinderen", helpers: "1 volwassene per 6 kinderen" },
    program: [
      { time: "0:00", what: "Binnenkomst met een snelle opdracht of quizvraag" },
      { time: "0:20", what: "Grote activiteit: escape room thuis, survival of knutselproject" },
      { time: "1:30", what: "Eten: pizza, pannenkoeken of taart" },
      { time: "2:00", what: "Teamspel of wedstrijd met punten" },
      { time: "2:30", what: "Prijsuitreiking en uitdeelcadeautjes" },
    ],
    games: [
      { name: "Escape room thuis", how: "Raadsels, codes en een slotje. Er zijn kant-en-klare spellen, of maak er zelf een.", search: "escape room spel kinderen" },
      { name: "Levend Stratego", how: "Twee teams met kaartjes, het liefst in een bos of grote tuin.", search: "levend stratego" },
      { name: "Quiz over de jarige", how: "Hoe goed kennen de vrienden de jarige?", search: "quiz buzzers" },
      { name: "Bouwwedstrijd", how: "Wie bouwt de hoogste toren van spaghetti en marshmallows?", search: "bouwstenen bulk kinderen" },
    ],
    tips: ["Laat de jarige meedenken over het programma; dat vinden ze op deze leeftijd belangrijk.", "Werk met punten en een prijsuitreiking, dat houdt het spannend.", "Plan het eten als pauze tussen twee grote activiteiten.", "Een uitje (zwemmen, klimmen, lasergamen) is een goed alternatief voor thuis."],
    faq: [
      { q: "Wat doe je op een kinderfeestje van 8 jaar?", a: "Een escape room thuis, levend Stratego, een bouwwedstrijd of een survivaltocht. Met punten en een prijsuitreiking." },
      { q: "Hoe lang duurt een feestje voor 8 of 9 jaar?", a: "Tweeënhalf tot drie uur, vaak met eten erbij." },
      { q: "Welke thema's passen bij 8 en 9 jaar?", a: "Harry Potter, Minecraft, Roblox, survival, K-pop, voetbal en wetenschap zijn populair." },
    ],
    photo: { id: "photo-1533222535026-754c501569dd", alt: "Kinderen spelen samen op een grasveld" },
  },
  {
    slug: "10-12-jaar",
    min: 10,
    max: 12,
    title: "Kinderfeestje 10, 11 of 12 jaar: ideeën die niet kinderachtig zijn",
    h1: "Kinderfeestje voor 10 tot 12 jaar",
    description: "Een kinderfeestje voor 10, 11 of 12 jaar dat niet kinderachtig is? Ideeën voor een filmavond, logeerfeest, escape room, eten en thema's.",
    intro: "Tussen 10 en 12 jaar willen kinderen vooral samen met vrienden iets leuks doen, zonder dat het kinderachtig voelt. Een logeerfeest, filmavond, karaoke of een spannende uitdaging werkt beter dan klassieke spelletjes.",
    facts: { duration: "3 uur of een logeerfeest", kids: "4 tot 10 kinderen", helpers: "1 volwassene op de achtergrond" },
    program: [
      { time: "0:00", what: "Binnenkomst met drinken en muziek" },
      { time: "0:30", what: "Activiteit: escape room, karaoke, bakken of een spel in teams" },
      { time: "1:30", what: "Samen eten: pizza maken of tacos" },
      { time: "2:15", what: "Film of spelletjesavond" },
      { time: "3:00", what: "Ophalen, of door als logeerfeest" },
    ],
    games: [
      { name: "Karaoke of danswedstrijd", how: "Met een karaokemicrofoon en de favoriete nummers van de groep.", search: "karaoke microfoon kind bluetooth" },
      { name: "Weerwolven", how: "Een spannend praatspel voor 8 of meer spelers, met een spelleider.", search: "weerwolven van wakkerdam" },
      { name: "Bakwedstrijd", how: "Twee teams versieren cupcakes; de ouders zijn de jury.", search: "cupcake versierset" },
      { name: "Escape room", how: "Een kant-en-klaar spel voor thuis of een echte escape room in de buurt.", search: "escape room spel tieners" },
    ],
    tips: ["Laat de jarige het programma grotendeels zelf kiezen.", "Geef de groep ruimte en houd je als ouder wat op de achtergrond.", "Maak samen eten, zoals pizza of tacos: dat is meteen een activiteit.", "Spreek bij een logeerfeest vooraf af hoe laat het licht uit gaat."],
    faq: [
      { q: "Wat doe je op een feestje voor 11 of 12 jaar?", a: "Een filmavond, logeerfeest, karaoke, een bakwedstrijd of een escape room. Liefst iets wat de jarige zelf kiest." },
      { q: "Is een thema nog leuk op deze leeftijd?", a: "Ja, maar dan stoerder: K-pop, Harry Potter, Wednesday, glow in the dark, survival of gaming." },
      { q: "Hoe organiseer je een logeerfeest?", a: "Nodig vier tot zes kinderen uit, plan eten, een film en een spel, en spreek af hoe laat het stil moet zijn. Laat iedereen een slaapzak meenemen." },
    ],
    photo: { id: "photo-1771681228863-4cb8ecfe0265", alt: "Kinderen spelen bij kleurige spelkraampjes" },
  },
];

export const kidsAgeBySlug = (slug: string) => KIDS_AGES.find((a) => a.slug === slug) ?? null;
