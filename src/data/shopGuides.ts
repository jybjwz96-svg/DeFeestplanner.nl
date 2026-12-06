/**
 * Cadeau-ideeën en kinderfeest-thema's: pagina's met een lijst ideeën, elk met een zoekknop naar
 * bol en Amazon (partnerlinks). Geen prijzen en geen verzonnen producten: alleen zoekopdrachten.
 */
export interface ShopIdea {
  name: string;
  why: string;
  search: string;
}

export interface ShopGuide {
  slug: string;
  kind: "cadeau" | "thema";
  title: string;
  /** Korte naam voor tegels en kruimelpad. */
  short: string;
  emoji: string;
  description: string;
  intro: string;
  sections: { title: string; ideas: ShopIdea[] }[];
  /** Extra tips zonder winkel (bijv. spelletjes bij een thema). */
  tips?: string[];
  faq: { q: string; a: string }[];
  cta: { href: string; label: string };
  /** Verkleedthema op /verkleden (id), als dat bestaat. */
  costume?: string;
}

const i = (name: string, why: string, search: string): ShopIdea => ({ name, why, search });

export const GIFT_GUIDES: ShopGuide[] = [
  {
    slug: "cadeau-30-jaar",
    kind: "cadeau",
    title: "Cadeau voor iemand die 30 wordt: 12 leuke ideeën",
    short: "Cadeau 30 jaar",
    emoji: "🎁",
    description: "Op zoek naar een cadeau voor iemand die 30 wordt? 12 ideeën, van persoonlijk en grappig tot een mooie beleving. Voor vriend, vriendin, partner of collega.",
    intro: "Dertig worden is een mijlpaal. Een goed cadeau is persoonlijk, een beetje grappig of iets om samen te beleven. Hier vind je ideeën in drie soorten, zodat je snel iets kiest dat past.",
    sections: [
      {
        title: "Persoonlijk",
        ideas: [
          i("Fotoboek met herinneringen", "Verzamel foto's van vrienden en familie van de afgelopen jaren.", "fotoboek maken"),
          i("Sterrenkaart van de geboortedatum", "Een poster met hoe de sterren stonden op de dag dat de jarige werd geboren.", "sterrenkaart poster"),
          i("Gegraveerd glas of karaf", "Met naam of '30' erop, voor bij de borrel.", "gegraveerd glas"),
          i("Boek '30 dingen om te doen voor je 30e'", "Grappig en meteen een lijstje voor het komende jaar.", "30 jaar boek cadeau"),
        ],
      },
      {
        title: "Om samen te doen",
        ideas: [
          i("Cocktailset", "Voor de jarige die graag gasten ontvangt.", "cocktailset"),
          i("Bordspel voor volwassenen", "Gezellig voor avonden met vrienden.", "bordspel volwassenen"),
          i("Escape room in een doos", "Een spannende avond thuis, zonder te reserveren.", "escape room spel thuis"),
          i("Fondue- of gourmetset", "Samen eten en tafelen, ook leuk als groepscadeau.", "fondueset"),
        ],
      },
      {
        title: "Klein en grappig",
        ideas: [
          i("30 jaar sjerp en button", "Om te dragen op het feest.", "30 jaar sjerp"),
          i("Mok met '30 jaar' tekst", "Klein cadeautje, elke dag in gebruik.", "30 jaar mok"),
          i("Snoeptaart of cadeaubox", "Altijd goed als extraatje.", "snoeptaart"),
          i("Instant camera", "Voor foto's op het feest die je meteen in handen hebt.", "instant camera"),
        ],
      },
    ],
    faq: [
      { q: "Wat geef je iemand die 30 wordt?", a: "Iets persoonlijks, zoals een fotoboek, iets om samen te doen, zoals een cocktailset of bordspel, of een grappig klein cadeau. Met een groep kun je samen iets groters geven." },
      { q: "Hoe voorkom je dubbele cadeaus?", a: "Vraag de jarige om een wenslijst. Gasten strepen af wat ze kopen, dan komt niets dubbel." },
    ],
    cta: { href: "/gidsen/30-jaar-feest-organiseren", label: "Tips voor het 30 jaar feest" },
  },
  {
    slug: "cadeau-40-jaar",
    kind: "cadeau",
    title: "Cadeau voor iemand die 40 wordt: 12 ideeën",
    short: "Cadeau 40 jaar",
    emoji: "🥂",
    description: "Een cadeau voor een veertigste verjaardag? 12 ideeën, van luxe en persoonlijk tot ontspannen en grappig. Voor man, vrouw, partner, vriend of collega.",
    intro: "Bij een veertigste verjaardag mag het cadeau iets bijzonders zijn. Denk aan iets om te genieten, iets persoonlijks of een cadeau met een knipoog naar 'de 40'.",
    sections: [
      {
        title: "Genieten",
        ideas: [
          i("Wijnpakket of whiskyproeverij", "Voor de liefhebber, om rustig van te genieten.", "whisky proeverij pakket"),
          i("Massagekussen of wellnessset", "Ontspannen na een drukke week.", "massagekussen"),
          i("Luxe badjas", "Een cadeau dat elke dag voelt als vakantie.", "luxe badjas"),
          i("Barbecue-accessoires", "Voor de jarige die graag aan de grill staat.", "bbq accessoires set"),
        ],
      },
      {
        title: "Persoonlijk",
        ideas: [
          i("Fotocollage of canvas", "Met foto's uit veertig jaar.", "foto canvas"),
          i("Krant van de geboortedag", "Wat gebeurde er op de dag dat de jarige werd geboren?", "krant geboortedag"),
          i("Gepersonaliseerde snijplank", "Met naam of een tekst erin gebrand.", "gepersonaliseerde snijplank"),
          i("Boek met vragen voor een herinneringsboek", "De jarige vult zijn eigen verhaal in, of jullie doen het samen.", "invulboek herinneringen"),
        ],
      },
      {
        title: "Met een knipoog",
        ideas: [
          i("40 jaar sjerp en versiering", "Voor op het feest.", "40 jaar versiering"),
          i("Leesbril met grappige tekst", "Voor wie tegen een grapje kan.", "grappige leesbril cadeau"),
          i("Bierpakket", "Speciaalbieren om te proeven.", "speciaalbier pakket"),
          i("Cadeaubox 'life begins at 40'", "Een box vol kleine verrassingen.", "40 jaar cadeau box"),
        ],
      },
    ],
    faq: [
      { q: "Wat is een leuk cadeau voor iemand die 40 wordt?", a: "Iets om van te genieten, zoals een wijn- of whiskypakket, iets persoonlijks zoals een fotocanvas, of een grappig cadeau met een knipoog naar de leeftijd." },
      { q: "Groepscadeau of los?", a: "Bij een groot feest is een groepscadeau vaak leuker: je kunt samen iets mooiers geven. Spreek af wie het regelt." },
    ],
    cta: { href: "/gidsen/40-jaar-feest-organiseren", label: "Tips voor het 40 jaar feest" },
  },
  {
    slug: "cadeau-abraham-sarah",
    kind: "cadeau",
    title: "Cadeau voor Abraham of Sarah (50 jaar): ideeën",
    short: "Cadeau Abraham of Sarah",
    emoji: "🎂",
    description: "Wat geef je iemand die Abraham of Sarah ziet? Ideeën voor een cadeau voor de 50e verjaardag: traditioneel, persoonlijk en om samen te beleven.",
    intro: "Wie 50 wordt 'ziet Abraham' of 'ziet Sarah'. Een mooie traditie, met de pop in de voortuin. Bij zo'n verjaardag past een cadeau met een verhaal.",
    sections: [
      {
        title: "Traditioneel",
        ideas: [
          i("Abraham- of Sarah-pop", "De bekende pop voor in de tuin of voor het raam.", "abraham pop"),
          i("Speculaas Abraham of Sarah", "Een grote koek, traditioneel bij de 50e.", "abraham speculaas"),
          i("50 jaar versiering", "Slingers, ballonnen en een bord voor de deur.", "50 jaar versiering"),
        ],
      },
      {
        title: "Persoonlijk",
        ideas: [
          i("Fotoboek met 50 jaar herinneringen", "Laat familie en vrienden foto's aanleveren.", "fotoboek maken"),
          i("Gegraveerde fles of glazen", "Met naam en jaartal.", "gegraveerde wijnfles"),
          i("Wijn uit het geboortejaar of een port", "Voor de wijnliefhebber.", "port cadeau"),
          i("Krant van de geboortedag", "Een leuke blik terug.", "krant geboortedag"),
        ],
      },
      {
        title: "Beleven",
        ideas: [
          i("Weekendje weg (cadeaubon)", "Samen genieten van een paar dagen rust.", "cadeaubon hotel overnachting"),
          i("Kookboek en kookworkshop thuis", "Voor de jarige die graag kookt.", "kookboek"),
          i("Tuin- of terrasverwarming", "Voor lange avonden buiten.", "terrasverwarmer"),
        ],
      },
    ],
    faq: [
      { q: "Wat geef je bij Abraham of Sarah?", a: "Traditioneel een Abraham- of Sarah-pop en speculaas. Daarnaast is iets persoonlijks of een beleving, zoals een weekendje weg, populair." },
      { q: "Waar zet je de Abraham-pop neer?", a: "Meestal in de voortuin of voor het raam, zodat de buren meegenieten. Doe het vroeg in de ochtend als verrassing." },
    ],
    cta: { href: "/gidsen/50-jaar-feest-organiseren", label: "Tips voor het 50 jaar feest" },
  },
  {
    slug: "cadeau-18-jaar",
    kind: "cadeau",
    title: "Cadeau voor iemand die 18 wordt: ideeën",
    short: "Cadeau 18 jaar",
    emoji: "🔑",
    description: "Cadeau-ideeën voor een 18e verjaardag: praktisch voor het eerste eigen leven, leuk voor op stap en persoonlijk om te bewaren.",
    intro: "Achttien worden betekent volwassen worden: rijbewijs, studie, misschien een eigen kamer. Een goed cadeau sluit daarop aan, of is gewoon leuk voor het feest.",
    sections: [
      {
        title: "Handig voor het eerste eigen leven",
        ideas: [
          i("Starterspakket voor op kamers", "Pannen, bestek of een waterkoker.", "pannenset starter"),
          i("Sleutelhanger voor de eerste autosleutel", "Ook leuk met naam erop.", "sleutelhanger gepersonaliseerd"),
          i("Koptelefoon met ruisonderdrukking", "Voor in de trein of tijdens het studeren.", "koptelefoon noise cancelling"),
        ],
      },
      {
        title: "Leuk en feestelijk",
        ideas: [
          i("Bluetooth-speaker", "Voor feestjes en op de kamer.", "bluetooth speaker"),
          i("Instant camera", "Om de mooiste momenten meteen vast te leggen.", "instant camera"),
          i("Gezelschapsspel voor vrienden", "Voor avonden met de vriendengroep.", "partyspel volwassenen"),
        ],
      },
      {
        title: "Persoonlijk",
        ideas: [
          i("Sieraad met initiaal of datum", "Om altijd te dragen.", "ketting initiaal"),
          i("Fotoboek '18 jaar'", "Van baby tot volwassen.", "fotoboek maken"),
          i("18 jaar versiering", "Voor een feest om niet te vergeten.", "18 jaar versiering"),
        ],
      },
    ],
    faq: [
      { q: "Wat geef je iemand die 18 wordt?", a: "Iets praktisch voor het volwassen leven, zoals spullen voor op kamers, iets leuks voor feestjes zoals een speaker, of iets persoonlijks om te bewaren." },
    ],
    cta: { href: "/gidsen/18-jaar-feest-organiseren", label: "Tips voor het 18 jaar feest" },
  },
  {
    slug: "kraamcadeau",
    kind: "cadeau",
    title: "Kraamcadeau of babyshower-cadeau: handige ideeën",
    short: "Kraamcadeau",
    emoji: "🍼",
    description: "Een kraamcadeau of cadeau voor de babyshower? Handige ideeën die ouders echt gebruiken, plus leuke persoonlijke cadeaus en iets voor de nieuwe ouders zelf.",
    intro: "Kraamcadeaus zijn er in overvloed, maar veel ervan blijft in de kast liggen. Kies iets dat de ouders echt gebruiken, of verras de ouders zelf. Vraag ook of er een wenslijst is.",
    sections: [
      {
        title: "Handig in de eerste maanden",
        ideas: [
          i("Hydrofiele doeken", "Je kunt er nooit genoeg van hebben.", "hydrofiele doeken"),
          i("Slaapzak voor baby's", "Veilig slapen, in een maat voor later.", "baby slaapzak"),
          i("Babyfoon", "Fijn voor de ouders, zeker in een groter huis.", "babyfoon"),
          i("Luiertaart", "Mooi om te geven en daarna gewoon te gebruiken.", "luiertaart"),
        ],
      },
      {
        title: "Persoonlijk",
        ideas: [
          i("Knuffel met naam", "Een cadeau om te bewaren.", "knuffel met naam"),
          i("Babyboek om in te vullen", "Voor de eerste woordjes en stapjes.", "babyboek invullen"),
          i("Geboorteposter", "Met naam, gewicht en datum.", "geboorteposter"),
        ],
      },
      {
        title: "Voor de ouders",
        ideas: [
          i("Ontbijt- of lunchpakket", "Voor de eerste drukke weken.", "ontbijtpakket"),
          i("Verzorgingsset voor de moeder", "Even tijd voor zichzelf.", "verzorgingsset vrouw"),
          i("Goede thermosbeker", "Warme koffie, ook als het even duurt.", "thermosbeker"),
        ],
      },
    ],
    faq: [
      { q: "Wat is een goed kraamcadeau?", a: "Iets dat ouders echt gebruiken, zoals hydrofiele doeken of een slaapzak, of iets persoonlijks zoals een knuffel met naam. Vraag of er een wenslijst is." },
      { q: "Wat neem je mee naar een babyshower?", a: "Vaak een cadeau van de wenslijst, of een luiertaart. Veel babyshowers hebben een gezamenlijk cadeau." },
    ],
    cta: { href: "/wenslijst", label: "Maak een wenslijst voor de baby" },
  },
  {
    slug: "cadeau-pensioen",
    kind: "cadeau",
    title: "Cadeau bij pensioen of afscheid: ideeën",
    short: "Cadeau bij pensioen",
    emoji: "🌅",
    description: "Een cadeau voor een collega die met pensioen gaat of afscheid neemt? Ideeën voor een persoonlijk, grappig of ontspannen afscheidscadeau.",
    intro: "Met pensioen gaan is het begin van een nieuwe fase, met meer tijd voor hobby's, reizen en rust. Een afscheidscadeau van collega's mag daar mooi bij passen.",
    sections: [
      {
        title: "Voor de vrije tijd",
        ideas: [
          i("Tuingereedschap of moestuinset", "Voor de jarige met groene vingers.", "moestuin starterset"),
          i("Fietstas of fietsaccessoires", "Meer tijd om te fietsen.", "fietstas"),
          i("Puzzel of legpuzzel van 1000 stukjes", "Voor rustige middagen.", "puzzel 1000 stukjes"),
          i("Verrekijker", "Voor wandelingen en vogels kijken.", "verrekijker"),
        ],
      },
      {
        title: "Herinnering aan het werk",
        ideas: [
          i("Gastenboek met wensen van collega's", "Iedereen schrijft een herinnering of wens.", "gastenboek"),
          i("Gegraveerde pen of klok", "Een klassiek afscheidscadeau.", "gegraveerde pen"),
          i("Fotoboek van de werkjaren", "Met foto's van uitjes en borrels.", "fotoboek maken"),
        ],
      },
      {
        title: "Met een knipoog",
        ideas: [
          i("Pensioen-versiering", "Voor de afscheidsborrel.", "pensioen versiering"),
          i("Mok 'Met pensioen'", "Klein en grappig.", "pensioen mok"),
          i("Boek over een nieuwe hobby", "Van koken tot vogels.", "hobbyboek"),
        ],
      },
    ],
    faq: [
      { q: "Wat geef je een collega die met pensioen gaat?", a: "Iets voor de vrije tijd, zoals tuingereedschap of een fietstas, een herinnering aan het werk zoals een gastenboek met wensen, of samen een groter groepscadeau." },
    ],
    cta: { href: "/gidsen/afscheidsfeest-organiseren", label: "Afscheidsfeest organiseren" },
  },
  {
    slug: "housewarming-cadeau",
    kind: "cadeau",
    title: "Housewarming-cadeau: wat neem je mee?",
    short: "Housewarming-cadeau",
    emoji: "🏡",
    description: "Wat neem je mee naar een housewarming? Ideeën voor een leuk en handig cadeau voor het nieuwe huis, van planten en serveerplanken tot iets persoonlijks.",
    intro: "Bij een housewarming neem je iets mee voor het nieuwe huis. Het hoeft niet groot te zijn: iets handigs, iets moois of iets lekkers is altijd welkom.",
    sections: [
      {
        title: "Mooi voor in huis",
        ideas: [
          i("Kamerplant met mooie pot", "Maakt het nieuwe huis meteen gezellig.", "kamerplant met pot"),
          i("Geurkaars of geurstokjes", "Een fijne geur in het nieuwe huis.", "geurkaars"),
          i("Poster van de nieuwe woonplaats", "Een kaart of illustratie van de stad.", "stadsposter"),
        ],
      },
      {
        title: "Handig",
        ideas: [
          i("Serveerplank", "Voor de eerste borrel in het nieuwe huis.", "serveerplank hout"),
          i("Gereedschapsset", "Voor alle klusjes na de verhuizing.", "gereedschapsset"),
          i("Mooie theedoeken of placemats", "Altijd nodig.", "theedoeken set"),
        ],
      },
      {
        title: "Persoonlijk",
        ideas: [
          i("Deurmat met naam", "Welkom bij de nieuwe bewoners.", "deurmat met naam"),
          i("Sleutelhanger met huis", "Voor de nieuwe sleutels.", "sleutelhanger huis"),
          i("Wijn of bubbels met eigen etiket", "Om te proosten op het nieuwe huis.", "wijn eigen etiket"),
        ],
      },
    ],
    faq: [
      { q: "Wat neem je mee naar een housewarming?", a: "Een plant, een geurkaars, iets handigs voor in de keuken, of een fles wijn. Iets persoonlijks zoals een deurmat met naam is ook leuk." },
    ],
    cta: { href: "/gidsen/housewarming-organiseren", label: "Housewarming organiseren" },
  },
  {
    slug: "cadeau-kinderfeestje",
    kind: "cadeau",
    title: "Cadeau voor een kinderfeestje: ideeën per leeftijd",
    short: "Cadeau kinderfeestje",
    emoji: "🧸",
    description: "Wat geef je op een kinderfeestje? Cadeau-ideeën per leeftijd, van peuter tot 10 jaar: speelgoed, knutselen, boeken en spellen die kinderen echt leuk vinden.",
    intro: "Je kind is uitgenodigd voor een feestje en je zoekt nog een cadeautje? Hier vind je ideeën die kinderen echt leuk vinden, per leeftijdsgroep.",
    sections: [
      {
        title: "3 tot 5 jaar",
        ideas: [
          i("Duplo of groot bouwmateriaal", "Altijd een succes bij peuters en kleuters.", "duplo"),
          i("Prentenboek", "Om samen voor te lezen.", "prentenboek"),
          i("Kleurboek met dikke stiften", "Lekker creatief bezig zijn.", "kleurboek peuter"),
        ],
      },
      {
        title: "5 tot 8 jaar",
        ideas: [
          i("Knutselset", "Armbandjes, kralen of schilderen.", "knutselset kinderen"),
          i("Spel voor het hele gezin", "Een spel dat ook ouders leuk vinden.", "gezelschapsspel kinderen 6 jaar"),
          i("Bouwset met technische onderdelen", "Voor kleine bouwers.", "bouwset kinderen"),
        ],
      },
      {
        title: "8 tot 12 jaar",
        ideas: [
          i("Experimenteerdoos", "Proefjes doen met slijm, kristallen of vulkanen.", "experimenteerdoos"),
          i("Boek uit een populaire serie", "Lekker lezen voor het slapengaan.", "kinderboek 9 jaar"),
          i("Buitenspeelgoed", "Een vlieger, waterpistolen of een springtouw.", "buitenspeelgoed"),
        ],
      },
    ],
    faq: [
      { q: "Wat geef je op een kinderfeestje?", a: "Iets kleins dat past bij de leeftijd: bouwmateriaal of een prentenboek voor jonge kinderen, een knutselset of spel voor 5 tot 8 jaar, en een experimenteerdoos of boek voor oudere kinderen." },
    ],
    cta: { href: "/feesten/kinderfeest", label: "Zelf een kinderfeest plannen" },
  },
];

export const THEME_GUIDES: ShopGuide[] = [
  {
    slug: "dino-feestje",
    kind: "thema",
    title: "Dino-feestje: versiering, spelletjes en traktaties",
    short: "Dino-feestje",
    emoji: "🦖",
    description: "Een dino-kinderfeestje organiseren? Ideeën voor dinoversiering, een dinotaart, spelletjes zoals fossielen zoeken en leuke uitdeelcadeautjes.",
    intro: "Dino's zijn een van de populairste thema's voor kinderfeestjes, van peuters tot een jaar of acht. Met groene versiering, een dino-speurtocht en een dinotaart wordt het een brullend succes.",
    sections: [
      { title: "Versiering", ideas: [i("Dino-versieringsset", "Slingers, ballonnen en een banner in één keer.", "dino versiering kinderfeest"), i("Folieballon in dinovorm", "Groot effect boven de tafel.", "dino folieballon"), i("Groene ballonnen", "Voor een jungle-gevoel.", "groene ballonnen")] },
      { title: "Tafel", ideas: [i("Dino-bordjes en bekers", "Past meteen bij het thema.", "dino bordjes bekers"), i("Dino-taarttopper", "Maak van elke taart een dinotaart.", "dino taarttopper"), i("Dino-cakevormpjes", "Voor cupcakes in het thema.", "dino cakevorm")] },
      { title: "Uitdeelcadeautjes", ideas: [i("Dino-figuurtjes", "Klein en altijd raak.", "dino figuren speelgoed"), i("Opgravingsset met fossielen", "Graaf je eigen dino op.", "dino opgraafset"), i("Dino-stickers", "Leuk voor in het uitdeelzakje.", "dino stickers")] },
    ],
    tips: ["Fossielen zoeken: verstop plastic dino's in een zandbak of bak met zand en laat de kinderen ze opgraven met kwastjes.", "Dino-eieren: vries kleine dino's in ijs en laat de kinderen ze met warm water 'uitbroeden'.", "Laat de kinderen bij binnenkomst een dino-masker kleuren."],
    faq: [{ q: "Voor welke leeftijd is een dino-feestje?", a: "Vooral voor kinderen van 3 tot 8 jaar, maar ook oudere dino-fans vinden het geweldig." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
  {
    slug: "eenhoorn-feestje",
    kind: "thema",
    title: "Eenhoorn-feestje: versiering, taart en spelletjes",
    short: "Eenhoorn-feestje",
    emoji: "🦄",
    description: "Een eenhoorn-kinderfeestje? Ideeën voor regenboogversiering, een eenhoorntaart, spelletjes en uitdeelcadeautjes vol glitter.",
    intro: "Pastelkleuren, regenbogen en glitter: een eenhoornfeestje is magisch. Met een paar slimme spullen toveren je de kamer om tot een sprookjesland.",
    sections: [
      { title: "Versiering", ideas: [i("Eenhoorn-versieringsset", "Slingers, ballonnen en een banner.", "eenhoorn versiering"), i("Pastel ballonnenboog", "Voor een mooie fotohoek.", "pastel ballonnenboog"), i("Eenhoorn-folieballon", "Een blikvanger in de kamer.", "eenhoorn folieballon")] },
      { title: "Tafel", ideas: [i("Eenhoorn-bordjes en servetten", "In zachte kleuren.", "eenhoorn bordjes"), i("Eenhoorn-taarttopper met hoorn", "Maak zelf een eenhoorntaart.", "eenhoorn taart topper"), i("Eetbare glitter", "Voor taart, cupcakes en drankjes.", "eetbare glitter")] },
      { title: "Uitdeelcadeautjes", ideas: [i("Eenhoorn-haarbandjes", "Iedereen wordt een eenhoorn.", "eenhoorn haarband"), i("Eenhoorn-sleutelhangers", "Klein en lief.", "eenhoorn sleutelhanger"), i("Glitterstiften", "Voor de knutselaars.", "glitterstiften")] },
    ],
    tips: ["Hoorn-ringgooien: zet een opblaasbare eenhoorn neer en gooi ringen om de hoorn.", "Knutsel samen eenhoorn-haarbandjes met vilt en glitter.", "Zoek de regenboog: verstop gekleurde kaartjes en laat de kinderen alle kleuren vinden."],
    faq: [{ q: "Wat eet je op een eenhoornfeestje?", a: "Regenboog-fruitspiesjes, roze limonade, cupcakes met eetbare glitter en natuurlijk een eenhoorntaart." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
  {
    slug: "piratenfeestje",
    kind: "thema",
    title: "Piratenfeestje: versiering, schatzoeken en verkleden",
    short: "Piratenfeestje",
    emoji: "🏴‍☠️",
    description: "Een piraten-kinderfeestje organiseren? Ideeën voor piratenversiering, een schattenjacht, verkleedspullen en uitdeelcadeautjes.",
    intro: "Ahoy! Een piratenfeest draait om avontuur: verkleden, een schatkaart en natuurlijk de schat vinden. Perfect voor kinderen van 4 tot 10 jaar.",
    sections: [
      { title: "Versiering", ideas: [i("Piratenversieringsset", "Vlaggen, slingers en ballonnen.", "piraten versiering"), i("Piratenvlag", "Voor in de tuin of aan de deur.", "piratenvlag"), i("Visnet als decoratie", "Hang er schelpen en munten in.", "visnet decoratie")] },
      { title: "Verkleden", ideas: [i("Piratenhoeden en ooglappen", "Voor alle kleine piraten.", "piratenhoed ooglap kind"), i("Piratenkostuum kind", "Voor de jarige kapitein.", "piratenpak kind"), i("Zwaarden van schuim", "Veilig vechten.", "foam zwaard")] },
      { title: "De schat", ideas: [i("Schatkist", "Om te vullen met snoep en prijsjes.", "schatkist piraten"), i("Gouden chocolademunten", "De echte piratenschat.", "chocolademunten goud"), i("Piraten-uitdeelcadeautjes", "Telescopen, kompasjes en stickers.", "piraten uitdeelcadeautjes")] },
    ],
    tips: ["Maak een schatkaart op 'oud' papier (kort in thee dopen en drogen) met opdrachten op elke plek.", "Laat de kinderen over de 'plank' lopen: een balk of lijn op de grond met krokodillen eromheen.", "Kanonskogels gooien: ballen in een emmer gooien vanaf steeds grotere afstand."],
    faq: [{ q: "Hoe maak je een schattenjacht?", a: "Verstop briefjes met aanwijzingen die naar de volgende plek leiden. Bij het laatste briefje ligt de schatkist met chocolademunten." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
    costume: "piraten",
  },
  {
    slug: "prinsessenfeestje",
    kind: "thema",
    title: "Prinsessenfeestje: versiering, verkleden en spelletjes",
    short: "Prinsessenfeestje",
    emoji: "👑",
    description: "Een prinsessen-kinderfeestje? Ideeën voor kasteelversiering, kroontjes, een prinsessentaart, spelletjes en uitdeelcadeautjes.",
    intro: "Kroontjes, jurken en een kasteel: een prinsessenfeest is een droom voor veel kinderen. Ook prinsen zijn natuurlijk welkom.",
    sections: [
      { title: "Versiering", ideas: [i("Prinsessenversiering", "Roze en goud, met een banner.", "prinsessen versiering"), i("Kasteel-achtergrond", "Voor een fotohoek als in een sprookje.", "kasteel achtergrond feest"), i("Lichtgordijn", "Voor een magische glans.", "lichtgordijn")] },
      { title: "Verkleden", ideas: [i("Kroontjes en tiara's", "Iedereen een kroon.", "tiara kinderen"), i("Prinsessenjurk", "Voor de jarige.", "prinsessenjurk kind"), i("Toverstafjes", "Om alles mooier te toveren.", "toverstaf kind")] },
      { title: "Tafel en uitdelen", ideas: [i("Gouden en roze bordjes", "Een koninklijk gedekte tafel.", "roze goud bordjes"), i("Kroon-taarttopper", "Op de prinsessentaart.", "kroon taarttopper"), i("Sieraden-knutselset", "Rijg je eigen kettinkje.", "sieraden maken kind")] },
    ],
    tips: ["Bal met stopdans: wie beweegt als de muziek stopt, is af.", "Versier je eigen kroon met stickers en steentjes.", "Kies de koningin of koning van de dag met een 'kroningsceremonie'."],
    faq: [{ q: "Wat doe je op een prinsessenfeestje?", a: "Verkleden, kroontjes versieren, een bal met stopdans en een high tea met kleine hapjes en limonade." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
  {
    slug: "superheldenfeestje",
    kind: "thema",
    title: "Superheldenfeestje: versiering, missies en verkleden",
    short: "Superheldenfeestje",
    emoji: "🦸",
    description: "Een superhelden-kinderfeestje organiseren? Ideeën voor versiering, capes en maskers, een superheldentraining en uitdeelcadeautjes.",
    intro: "Elk kind is wel eens een superheld. Met capes, maskers en een echte superheldentraining wordt het feest een avontuur vol actie.",
    sections: [
      { title: "Versiering", ideas: [i("Superhelden-versieringsset", "Met POW! en BOEM! tekstballonnen.", "superhelden versiering"), i("Stadsachtergrond voor de fotohoek", "Vlieg boven de stad.", "superhelden achtergrond"), i("Rode, blauwe en gele ballonnen", "Superheldenkleuren.", "ballonnen rood blauw geel")] },
      { title: "Verkleden", ideas: [i("Capes en maskers voor kinderen", "Een set voor alle gasten.", "superhelden cape masker kinderen"), i("Superheldenpak kind", "Voor de jarige held.", "superheldenpak kind"), i("Polsbandjes", "Voor extra superkrachten.", "superhelden armbandjes")] },
      { title: "Uitdelen", ideas: [i("Superhelden-stickers", "Voor in het uitdeelzakje.", "superhelden stickers"), i("Medailles 'Superheld'", "Na de training verdiend.", "medailles kinderen"), i("Stuiterballen", "Superkrachten in het klein.", "stuiterballen")] },
    ],
    tips: ["Superheldentraining: een parcours met kruipen, springen en balanceren. Iedereen krijgt daarna een medaille.", "Red de knuffel: verstop knuffels die de helden moeten redden.", "Ontwerp je eigen superheldenlogo op een T-shirt."],
    faq: [{ q: "Wat doe je op een superheldenfeestje?", a: "Een superheldentraining met een parcours, capes en maskers maken, en een reddingsmissie door het huis of de tuin." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
    costume: "superhelden",
  },
  {
    slug: "ruimte-feestje",
    kind: "thema",
    title: "Ruimte-feestje: versiering, raketten en spelletjes",
    short: "Ruimte-feestje",
    emoji: "🚀",
    description: "Een ruimte- of astronautenfeestje? Ideeën voor sterrenversiering, raketten, glow-in-the-dark en spelletjes voor kleine astronauten.",
    intro: "Drie, twee, één... lancering! Een ruimtefeest met planeten, sterren en raketten is spannend en leerzaam tegelijk.",
    sections: [
      { title: "Versiering", ideas: [i("Ruimte-versieringsset", "Planeten, raketten en sterren.", "ruimte versiering kinderfeest"), i("Glow-in-the-dark sterren", "Voor een sterrenhemel binnen.", "glow in the dark sterren"), i("Sterrenprojector", "Tover de kamer om tot het heelal.", "sterrenprojector")] },
      { title: "Tafel", ideas: [i("Ruimte-bordjes en bekers", "Past bij het thema.", "ruimte bordjes"), i("Raket-taarttopper", "Voor een rakettaart.", "raket taarttopper"), i("Zwarte en zilveren ballonnen", "Als planeten aan het plafond.", "zwarte zilveren ballonnen")] },
      { title: "Uitdelen", ideas: [i("Glow sticks", "Voor in het donker.", "glow sticks"), i("Mini-raketjes of zweefvliegtuigjes", "Om mee naar huis te nemen.", "zweefvliegtuigjes"), i("Astronautenstickers", "Voor in het uitdeelzakje.", "ruimte stickers")] },
    ],
    tips: ["Bouw een raket van een grote doos en laat de kinderen hem versieren.", "Maanlanding: spring van 'planeet' naar 'planeet' (kussens) zonder de vloer te raken.", "Doe de lichten uit en laat de sterrenprojector aan voor een verhaal."],
    faq: [{ q: "Voor welke leeftijd is een ruimtefeest?", a: "Vooral voor kinderen van 4 tot 10 jaar. Oudere kinderen vinden proefjes met raketten van frisdrank en mentos leuk (buiten!)." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
  {
    slug: "zeemeermin-feestje",
    kind: "thema",
    title: "Zeemeermin-feestje: versiering en spelletjes",
    short: "Zeemeermin-feestje",
    emoji: "🧜",
    description: "Een zeemeermin-kinderfeestje? Ideeën voor oceaanversiering, schelpen, een zeemeermintaart, spelletjes en uitdeelcadeautjes.",
    intro: "Glinsterende staarten, schelpen en de kleuren van de zee: een zeemeerminfeest is perfect voor een zomerse dag, of om de zee naar binnen te halen.",
    sections: [
      { title: "Versiering", ideas: [i("Zeemeermin-versieringsset", "In zeegroen, blauw en paars.", "zeemeermin versiering"), i("Ballonnen in oceaankleuren", "Voor een ballonnenboog.", "ballonnen blauw groen paars"), i("Visnet met schelpen", "Hang ze aan het plafond.", "visnet schelpen decoratie")] },
      { title: "Tafel", ideas: [i("Zeemeermin-bordjes", "Glinsterend en vrolijk.", "zeemeermin bordjes"), i("Zeemeerminstaart-taarttopper", "Voor de taart.", "zeemeermin taarttopper"), i("Schelpvormpjes voor chocolade", "Maak zelf chocoladeschelpen.", "schelp chocoladevorm")] },
      { title: "Uitdelen", ideas: [i("Zeemeermin-haarclips", "Voor alle meerminnen.", "zeemeermin haarclip"), i("Pailletten-etui", "Met omkeerbare glitters.", "pailletten etui"), i("Badspeeltjes", "Voor in bad.", "badspeelgoed")] },
    ],
    tips: ["Visjes vangen: magnetische hengels en papieren visjes in een bak 'water'.", "Schatten zoeken in een bak met zand of gekleurde rijst.", "Bij mooi weer: een zwembadje of waterspelletjes in de tuin."],
    faq: [{ q: "Wat doe je op een zeemeerminfeestje?", a: "Visjes vangen, schatten zoeken in zand, een zeemeerminstaart knutselen en bij mooi weer waterspelletjes." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
  {
    slug: "voetbal-kinderfeestje",
    kind: "thema",
    title: "Voetbal-kinderfeestje: versiering, toernooi en prijzen",
    short: "Voetbal-kinderfeestje",
    emoji: "⚽",
    description: "Een voetbal-kinderfeestje organiseren? Ideeën voor versiering, een minitoernooi in de tuin of op het veld, medailles en uitdeelcadeautjes.",
    intro: "Voor kinderen die altijd met een bal bezig zijn: een voetbalfeest met een echt toernooi, een prijsuitreiking en een taart in de vorm van een bal.",
    sections: [
      { title: "Versiering", ideas: [i("Voetbalversiering", "Slingers, ballonnen en een banner.", "voetbal versiering kinderfeest"), i("Voetbal-folieballon", "Boven de tafel.", "voetbal folieballon"), i("Groen tafelkleed als veld", "Met witte lijnen erop.", "groen tafelkleed")] },
      { title: "Het toernooi", ideas: [i("Pop-up voetbaldoeltjes", "Snel opgezet in de tuin of het park.", "pop up voetbaldoeltjes"), i("Hesjes in twee kleuren", "Zo zie je wie bij welk team hoort.", "trainingshesjes kinderen"), i("Fluitje", "Voor de scheidsrechter.", "scheidsrechter fluitje")] },
      { title: "Prijzen en uitdelen", ideas: [i("Medailles", "Iedereen is een kampioen.", "medailles kinderen voetbal"), i("Beker voor de jarige", "Voor de man of vrouw van de wedstrijd.", "voetbal beker trofee"), i("Voetbal-stuiterballen", "Voor in het uitdeelzakje.", "voetbal stuiterbal")] },
    ],
    tips: ["Penaltybokaal: om de beurt een penalty nemen, wie mist is af.", "Maak een poule met korte wedstrijdjes van vijf minuten.", "Sluit af met een echte prijsuitreiking en medailles voor iedereen."],
    faq: [{ q: "Waar houd je een voetbalfeestje?", a: "In de tuin, een park of op een sportveld. Veel voetbalclubs verhuren hun veld of kantine voor een kinderfeest." }],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
  },
];

export const SHOP_GUIDES = [...GIFT_GUIDES, ...THEME_GUIDES];
export const shopGuideBySlug = (kind: ShopGuide["kind"], slug: string) => SHOP_GUIDES.find((g) => g.kind === kind && g.slug === slug) ?? null;
/** Webadres van de pagina. */
export const shopGuidePath = (g: Pick<ShopGuide, "kind" | "slug">) => (g.kind === "cadeau" ? `/cadeau-ideeen/${g.slug}` : `/kinderfeest-thema/${g.slug}`);
