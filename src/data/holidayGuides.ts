/**
 * Tips per feestdag voor de feestkalender (/feestkalender/<id>).
 * De datums komen uit seasons.ts (OCCASIONS), deze inhoud hoort er per id bij.
 */
export interface HolidayGuide {
  id: string;
  /** Titel voor Google, bijv. "Sinterklaasavond organiseren". */
  seoTitle: string;
  description: string;
  intro: string;
  /** Wanneer je waarmee begint. */
  planning: { when: string; what: string }[];
  tips: string[];
  /** Interne links die goed passen. */
  links: { href: string; label: string }[];
}

export const HOLIDAY_GUIDES: HolidayGuide[] = [
  {
    id: "sinterklaas",
    seoTitle: "Sinterklaasavond organiseren: tips, lootjes en gedichten",
    description: "Pakjesavond organiseren? Lootjes trekken, surprises, gedichten en strooigoed: zo regel je een gezellige Sinterklaasavond zonder stress.",
    intro: "Pakjesavond draait om gezelligheid: lootjes, zelfgemaakte surprises, grappige gedichten en een tafel vol strooigoed. Met een beetje voorbereiding wordt het voor iedereen een feest, van kleuters tot opa.",
    planning: [
      { when: "3 tot 4 weken van tevoren", what: "Prik de avond, trek lootjes en spreek een budget per cadeau af." },
      { when: "2 weken van tevoren", what: "Cadeaus kopen en beginnen aan de surprise. Bestel online op tijd, eind november is het druk." },
      { when: "1 week van tevoren", what: "Gedichten schrijven, strooigoed, chocoladeletters en speculaas in huis halen." },
      { when: "Op de avond zelf", what: "Zak met pepernoten klaar, muziek aan en een vaste volgorde om pakjes uit te pakken." },
    ],
    tips: [
      "Trek lootjes online, dan hoeft niemand bij elkaar te komen en weet echt niemand wie wie heeft.",
      "Spreek af hoe lang een gedicht ongeveer is, dan blijft het tempo erin.",
      "Laat het jongste kind beginnen met uitpakken, daarna om de beurt de kring rond.",
      "Zet een grote vuilniszak klaar voor al het papier, dat scheelt opruimen.",
      "Hulp nodig bij het rijmen? Laat een gedicht maken en pas het daarna zelf aan.",
      "Voor kleine kinderen: laat de Sint of een Piet aanbellen en een zak pakjes achterlaten.",
    ],
    links: [
      { href: "/lootjes", label: "Lootjes trekken" },
      { href: "/teksten", label: "Hulp bij een Sinterklaasgedicht" },
      { href: "/feesten/sinterklaas", label: "Checklist Sinterklaas" },
      { href: "/bingo", label: "Feestbingo" },
    ],
  },
  {
    id: "kerst",
    seoTitle: "Kerstdiner of kerstborrel organiseren: complete checklist",
    description: "Een kerstdiner of kerstborrel organiseren? Met deze planning, tips en checklist heb je op tijd alles in huis, van tafeldecoratie tot hapjes.",
    intro: "Kerst is samen aan tafel, lichtjes in huis en lekker eten. Of het nu een uitgebreid kerstdiner wordt of een borrel met de buren: met een goede planning geniet je zelf ook.",
    planning: [
      { when: "4 weken van tevoren", what: "Gastenlijst maken en de datum met de familie afspreken. Huur je iets, zoals gourmetstellen of extra stoelen? Reserveer nu." },
      { when: "2 weken van tevoren", what: "Menu kiezen, boodschappenlijst maken en houdbare dingen al kopen." },
      { when: "3 dagen van tevoren", what: "Vlees of vis ophalen, tafel en decoratie klaarzetten, drankjes koud zetten." },
      { when: "Op de dag zelf", what: "Voorgerecht en toetje vooraf maken, zodat jij ook aan tafel zit." },
    ],
    tips: [
      "Gourmetten of steengrillen is makkelijk voor grote groepen: iedereen maakt zijn eigen bord.",
      "Laat gasten iets meenemen, zoals het voorgerecht of een toetje. Zo verdeel je het werk.",
      "Zet een speellijst met kerstmuziek klaar, zacht op de achtergrond.",
      "Doe een kerstspel na het eten, zoals een cadeauspel met dobbelstenen.",
      "Leg alvast bakjes en folie klaar voor restjes die gasten mee naar huis nemen.",
    ],
    links: [
      { href: "/feesten/kerstfeest", label: "Checklist kerstfeest" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
      { href: "/hapjes", label: "Hapjes" },
      { href: "/spelletjes", label: "Spelletjes" },
    ],
  },
  {
    id: "oudjaar",
    seoTitle: "Oud en Nieuw feest thuis organiseren: tips en checklist",
    description: "Oud en Nieuw thuis vieren? Oliebollen, bubbels, aftellen en spelletjes: zo organiseer je een gezellige oudejaarsavond.",
    intro: "Oudejaarsavond is gezellig bijpraten, oliebollen, spelletjes en samen aftellen. Met deze tips wordt het een avond om op terug te kijken, en begin je het nieuwe jaar zonder berg afwas.",
    planning: [
      { when: "3 weken van tevoren", what: "Gasten uitnodigen en vragen wie wat meeneemt." },
      { when: "1 week van tevoren", what: "Oliebollen bestellen of het beslag plannen, bubbels en fris kopen." },
      { when: "Op 31 december", what: "Hapjes klaarzetten, een quiz over het afgelopen jaar voorbereiden en een klok klaarzetten voor het aftellen." },
    ],
    tips: [
      "Zorg ook voor alcoholvrije bubbels, voor kinderen en de Bob.",
      "Een quiz over het afgelopen jaar is een leuke manier om de avond door te komen.",
      "Laat iedereen een goed voornemen op een briefje schrijven en lees ze volgend jaar terug.",
      "Huisdieren zijn vaak bang voor vuurwerk: zorg voor een rustig plekje binnen.",
      "Zet emmers water en een brandblusser klaar als er buiten vuurwerk is.",
    ],
    links: [
      { href: "/feesten/oud-en-nieuw", label: "Checklist oud en nieuw" },
      { href: "/cocktails", label: "Cocktails en mocktails" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
    ],
  },
  {
    id: "valentijn",
    seoTitle: "Valentijnsdag vieren: ideeën voor een etentje of feestje",
    description: "Ideeën voor Valentijnsdag: een romantisch diner thuis, een Galentine's feestje met vrienden of een verrassing. Met tips en sfeer.",
    intro: "Valentijnsdag hoeft niet groots. Een zelfgekookt diner met kaarslicht of een avond met vrienden (Galentine's) maakt de dag al bijzonder.",
    planning: [
      { when: "1 week van tevoren", what: "Kies: samen thuis, uit eten of een feestje met vrienden. Restaurants zitten snel vol." },
      { when: "1 dag van tevoren", what: "Boodschappen, bloemen en kaarsjes in huis halen." },
    ],
    tips: [
      "Kook een menu dat je vooraf kunt maken, dan heb je zelf meer tijd.",
      "Een speellijst met jullie liedjes maakt het persoonlijk.",
      "Schrijf een kaartje met de hand, dat wordt vaak het langst bewaard.",
    ],
    links: [
      { href: "/feesten/valentijn", label: "Checklist Valentijnsdag" },
      { href: "/inspiratie#romantisch", label: "Romantische stijl" },
      { href: "/cocktails", label: "Cocktails en mocktails" },
    ],
  },
  {
    id: "carnaval",
    seoTitle: "Carnavalsfeest organiseren: verkleedideeën en tips",
    description: "Een carnavalsfeest thuis of in de buurt organiseren? Verkleedideeën, muziek, hapjes en een checklist zodat je niets vergeet.",
    intro: "Carnaval is verkleden, polonaise en vooral samen plezier maken. Of je nu in het zuiden in de optocht loopt of thuis een feest geeft: kleur en goede muziek zijn het belangrijkst.",
    planning: [
      { when: "3 weken van tevoren", what: "Thema kiezen en gasten uitnodigen, dan heeft iedereen tijd voor een pak." },
      { when: "1 week van tevoren", what: "Slingers, confetti, schmink en een speellijst met carnavalsmuziek regelen." },
    ],
    tips: [
      "Een thema helpt gasten met verkleden, bijvoorbeeld boerenkiel, dieren of superhelden.",
      "Geef een prijs voor het beste kostuum.",
      "Zorg voor snel en hartig eten, zoals worstenbroodjes en soep.",
    ],
    links: [
      { href: "/feesten/carnaval", label: "Checklist carnaval" },
      { href: "/verkleden", label: "Verkleedideeën" },
      { href: "/feesten/themafeest", label: "Verkleed- en themafeest" },
    ],
  },
  {
    id: "pasen",
    seoTitle: "Paasbrunch organiseren en eieren zoeken: tips",
    description: "Een paasbrunch met familie of eieren zoeken met de kinderen? Zo organiseer je een gezellige Pasen, met checklist en spelletjes.",
    intro: "Pasen is een feest voor jong en oud: een uitgebreide brunch, eieren verven en natuurlijk eieren zoeken in de tuin.",
    planning: [
      { when: "2 weken van tevoren", what: "Gasten uitnodigen en verdelen wie wat meeneemt voor de brunch." },
      { when: "Een paar dagen van tevoren", what: "Eieren verven en paaseitjes kopen. Tel ze, dan weet je hoeveel er gevonden moeten worden." },
      { when: "Op de dag zelf", what: "Eieren verstoppen voordat de kinderen er zijn en de brunchtafel dekken." },
    ],
    tips: [
      "Geef kleine kinderen een eigen kleur ei, dan vindt iedereen evenveel.",
      "Verse broodjes, eitjes, zalm en fruit: houd de brunch simpel en lekker.",
      "Bij slecht weer kun je eieren ook binnen verstoppen.",
    ],
    links: [
      { href: "/feesten/pasen", label: "Checklist Pasen" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
      { href: "/spelletjes", label: "Spelletjes" },
    ],
  },
  {
    id: "koningsdag",
    seoTitle: "Koningsdag feest organiseren: oranje tips en spelletjes",
    description: "Koningsdag vieren met een feestje in de straat of tuin? Oranje decoratie, spelletjes, vrijmarkt en hapjes: alles op een rij.",
    intro: "Koningsdag is het feest van oranje, vrijmarkten en spelletjes op straat. Een feestje in de tuin of straat is de perfecte afsluiter.",
    planning: [
      { when: "4 weken van tevoren", what: "Wil je een straatfeest? Vraag op tijd een vergunning aan bij je gemeente." },
      { when: "2 weken van tevoren", what: "Oranje versiering, vlaggetjes en spelletjes regelen." },
      { when: "Op de dag zelf", what: "Vroeg op voor de vrijmarkt, 's middags spelletjes en 's avonds een borrel." },
    ],
    tips: [
      "Oudhollandse spelletjes zoals zaklopen en spijkerpoepen zijn altijd een hit.",
      "Zet een bak met oranje accessoires klaar voor gasten die zijn vergeten zich te verkleden.",
      "Tompouces horen erbij!",
    ],
    links: [
      { href: "/feesten/koningsdag", label: "Checklist Koningsdag" },
      { href: "/feesten/buurtfeest", label: "Buurtfeest" },
      { href: "/spelletjes", label: "Spelletjes" },
    ],
  },
  {
    id: "moederdag",
    seoTitle: "Moederdag vieren: ideeën voor ontbijt, brunch of uitje",
    description: "Moederdag ideeën: ontbijt op bed, een brunch met de familie of een middag samen. Simpele tips om mama in het zonnetje te zetten.",
    intro: "Moederdag is het moment om mama te verwennen. Een ontbijt op bed, een brunch met de hele familie of een uitje: het gebaar telt.",
    planning: [
      { when: "1 week van tevoren", what: "Kies wat jullie gaan doen en spreek af met broers of zussen." },
      { when: "1 dag van tevoren", what: "Boodschappen, bloemen en een kaartje regelen." },
    ],
    tips: [
      "Laat kinderen een kaart of tekening maken, dat vindt elke moeder mooi.",
      "Een brunch thuis is gezellig en goed voor te bereiden.",
    ],
    links: [
      { href: "/eigen-feest", label: "Eigen feest maken" },
      { href: "/teksten", label: "Hulp bij een tekst op het kaartje" },
    ],
  },
  {
    id: "vaderdag",
    seoTitle: "Vaderdag vieren: barbecue, uitje of cadeau-ideeën",
    description: "Vaderdag ideeën: een barbecue in de tuin, een uitje of een gezellige middag. Tips om papa in het zonnetje te zetten.",
    intro: "Op Vaderdag zet je papa in het zonnetje. Een barbecue in de tuin is een klassieker, maar een uitje of een spelletjesmiddag kan ook.",
    planning: [
      { when: "1 week van tevoren", what: "Kies wat jullie gaan doen en nodig de familie uit." },
      { when: "1 dag van tevoren", what: "Boodschappen doen en de barbecue schoonmaken." },
    ],
    tips: [
      "Laat papa een keer niet zelf achter de barbecue staan.",
      "Een quiz over papa is leuk om met de familie te spelen.",
    ],
    links: [
      { href: "/feesten/zomerfeest", label: "Checklist zomerfeest" },
      { href: "/spelletjes", label: "Spelletjes" },
    ],
  },
  {
    id: "zomer",
    seoTitle: "Zomerfeest of tuinfeest organiseren: checklist en tips",
    description: "Een tuinfeest of zomerfeest organiseren? Partytent, barbecue, verlichting, muziek en een checklist zodat je niets vergeet.",
    intro: "Lange avonden, een barbecue en lichtjes in de tuin: de zomer is perfect voor een feest buiten. Denk wel aan een plan voor regen.",
    planning: [
      { when: "6 weken van tevoren", what: "Datum prikken en gasten uitnodigen. Huur je een partytent? Reserveer op tijd, in de zomer is er veel vraag." },
      { when: "2 weken van tevoren", what: "Barbecue, verlichting en muziek regelen. Laat de buren weten dat er een feest is." },
      { when: "Op de dag zelf", what: "Drankjes koud zetten, zonnebrand en muggenspray klaarleggen." },
    ],
    tips: [
      "Zorg altijd voor een plan B bij regen: een partytent of een plek binnen.",
      "Lichtsnoeren maken het 's avonds meteen sfeervol.",
      "Laat gasten iets meenemen voor de barbecue, dat scheelt in kosten.",
    ],
    links: [
      { href: "/feesten/zomerfeest", label: "Checklist zomerfeest" },
      { href: "/locatie-huren", label: "Locatie huren" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
    ],
  },
  {
    id: "halloween",
    seoTitle: "Halloweenfeest organiseren: decoratie, hapjes en kostuums",
    description: "Een griezelig Halloweenfeest organiseren? Ideeën voor decoratie, kostuums, spannende hapjes en spelletjes voor kinderen en volwassenen.",
    intro: "Halloween wordt in Nederland steeds populairder. Met pompoenen, spinnenwebben en griezelige hapjes maak je er een spannend feest van, voor kinderen en volwassenen.",
    planning: [
      { when: "3 weken van tevoren", what: "Gasten uitnodigen en een dresscode afspreken." },
      { when: "1 week van tevoren", what: "Pompoenen, decoratie en schmink kopen." },
      { when: "Op de dag zelf", what: "Pompoenen uithollen, het huis donker maken en griezelige muziek aan." },
    ],
    tips: [
      "Spinnenwebben, kaarsjes op batterijen en rood licht zorgen voor sfeer.",
      "Maak hapjes griezelig met simpele trucjes, zoals mummie-worstjes in bladerdeeg.",
      "Doe een kostuumwedstrijd met een prijs voor de engste outfit.",
    ],
    links: [
      { href: "/feesten/themafeest", label: "Verkleed- en themafeest" },
      { href: "/verkleden", label: "Verkleedideeën" },
      { href: "/hapjes", label: "Hapjes" },
    ],
  },
];

export const guideById = (id: string) => HOLIDAY_GUIDES.find((g) => g.id === id) ?? null;
