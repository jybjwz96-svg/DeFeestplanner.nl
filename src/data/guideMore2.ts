/**
 * Uitgebreide inhoud voor de overige gidsen (12 dec 2026). Zie guideMore.ts voor de opbouw.
 * Foto's: Unsplash-id's (gratis licentie), alleen beelden die al eerder zijn gecontroleerd.
 */
import type { GuideMore, GuidePhoto } from "./guideMore";

const P = (id: string, alt: string, caption?: string): GuidePhoto => ({ id: `photo-${id}`, alt, caption });

export const GUIDE_MORE_2: Record<string, GuideMore> = {
  "verjaardagsfeest-organiseren": {
    gallery: [
      P("1545696563-af8f6ec2295a", "Kaarsjes op een verjaardagstaart aansteken", "Het taartmoment geeft de avond een middelpunt."),
      P("1699730185428-d11054059c7f", "Vrienden vieren feest met confetti en ballonnen", "Een handvol confetti bij het zingen: direct feest."),
      P("1689601535474-195d10eca664", "Gouden ballonnen met Happy Birthday", "Een letterslinger is de snelste versiering die er is."),
      P("1580657274234-7339717f4541", "Champagne wordt in glazen geschonken", "Proosten op de jarige: zet de glazen alvast klaar."),
    ],
    facts: [
      { label: "Uitnodigen", value: "3 tot 4 weken vooraf" },
      { label: "Hapjes", value: "8 tot 10 p.p." },
      { label: "Drankjes", value: "Ca. 1 per uur p.p." },
      { label: "Duur", value: "4 tot 5 uur" },
    ],
    scheduleTitle: "Voorbeeldavond: verjaardag thuis van 20.00 tot 0.30 uur",
    schedule: [
      { time: "19.30", what: "Laatste dingen klaarzetten: koude hapjes op tafel, drank koud, muziek zacht aan." },
      { time: "20.00", what: "Gasten komen binnen. Iemand anders neemt jassen en cadeaus aan, jij begroet." },
      { time: "20.30", what: "Taart en koffie, eventueel met een korte toost." },
      { time: "21.30", what: "Warme hapjes de oven in, zoals bitterballen of saucijzenbroodjes." },
      { time: "22.00", what: "Muziek iets harder, licht iets lager. Tijd voor een spelletje of de fotoquiz." },
      { time: "23.30", what: "Iets kleins hartigs als afsluiter, zoals tosti's of een broodje." },
      { time: "0.30", what: "Afronden. Laat een paar vrienden helpen met de grootste rommel." },
    ],
    timeline: [
      { when: "4 weken vooraf", todo: ["Gastenlijst maken", "Plek kiezen", "Uitnodiging versturen"] },
      { when: "2 weken vooraf", todo: ["Menu en drankjes bepalen", "Versiering bestellen", "Speellijst maken"] },
      { when: "De week ervoor", todo: ["Aantal gasten tellen", "Taart bestellen", "Taken verdelen"] },
      { when: "De dag ervoor", todo: ["Boodschappen doen", "Koude hapjes maken", "Huis opruimen en versieren"] },
    ],
    invite:
      "Ik word 35 en dat wil ik vieren! 🎉\n\nZaterdag 18 april vanaf 20.00 uur\nBij mij thuis: Lindelaan 8, Amersfoort\n\nNeem vooral jezelf mee, voor de hapjes en drankjes wordt gezorgd.\nLaat je voor 10 april weten of je komt?\n\nTot dan! Lisa",
    examples: [
      { emoji: "🍕", title: "Pizza-avond", text: "Zet deeg, saus en beleg klaar en laat iedereen zijn eigen pizza maken. Gezellig, makkelijk en iedereen eet wat hij lekker vindt." },
      { emoji: "🔥", title: "Tuinfeest met barbecue", text: "Lichtsnoeren boven de tafel, een koelbox vol drankjes en de barbecue als middelpunt. Ideaal tussen mei en september.", href: "/gidsen/tuinfeest-organiseren" },
      { emoji: "🎤", title: "Quiz- of karaoke-avond", text: "Maak een pubquiz met vragen over de jarige, of zet karaoke aan op de tv. Zo heb je meteen een programma." },
    ],
    more: [
      { title: "Voor als je weinig ruimte hebt", text: "Haal stoelen weg in plaats van extra stoelen neer te zetten: staande gasten mengen beter en er past meer in. Zet de drank in een andere ruimte dan de hapjes, dan blijft niet iedereen in de keuken hangen. Een paar statafels of een vrijgemaakte vensterbank werken prima als plek om een glas neer te zetten." },
      { title: "Kinderen op een volwassenenfeest", text: "Zijn er kinderen bij, maak dan een kinderhoek met kleurplaten, een film of een spelcomputer. Zet limonade en iets lekkers op hun hoogte. Zo kunnen de ouders ook ontspannen." },
    ],
    faq: [
      { q: "Wat zet je op de uitnodiging van een verjaardag?", a: "Je naam en leeftijd (als je dat wilt), datum, begin- en eindtijd, adres, of er gegeten wordt en voor wanneer mensen moeten laten weten of ze komen. Een cadeautip of wenslijst kun je erbij zetten." },
      { q: "Moet ik een verjaardagsfeest thema geven?", a: "Dat hoeft niet, maar het maakt kiezen makkelijker. Een simpele dresscode zoals 'iets met goud' of 'foute jaren 90' geeft al veel sfeer." },
    ],
    games: ["fotoquiz-jarige", "pubquiz", "karaoke"],
    wishlist: true,
  },

  "hoeveel-eten-en-drinken-per-persoon": {
    hero: P("1562050344-f7ad946cee35", "Lange gedekte tafel met kaarsen"),
    gallery: [
      P("1580657274234-7339717f4541", "Champagne wordt in glazen geschonken", "Eén fles bubbels geeft zo'n zes glazen."),
      P("1752630169799-fc5d4b48a922", "Vers gebakken broodjes op een rij", "Brood en broodjes vullen goed en zijn voordelig."),
      P("1630748661719-875c3b7ebfb7", "Plakjes komkommer, kaas en mais", "Rauwkost en kaas: snel klaar en altijd op."),
      P("1731004270604-78999bfc0bf6", "Rood-witte zakjes popcorn", "Popcorn is de goedkoopste vulling voor laat op de avond."),
    ],
    facts: [
      { label: "Drankjes", value: "2 het eerste uur, daarna 1 per uur" },
      { label: "Hapjes (borrel)", value: "8 tot 10 p.p." },
      { label: "BBQ-vlees", value: "200 tot 250 gram p.p." },
      { label: "IJsblokjes", value: "0,5 kilo p.p." },
    ],
    scheduleTitle: "Rekenvoorbeeld: borrel van 4 uur met 30 gasten",
    schedule: [
      { time: "Drinken", what: "30 gasten × 5 drankjes = 150 drankjes. Bijvoorbeeld 60 glazen bier, 4 flessen wijn rood en 4 wit, 15 liter frisdrank en water." },
      { time: "Hapjes", what: "30 × 9 = 270 hapjes. Bijvoorbeeld 3 borrelplanken, 60 bitterballen, 60 saucijzenbroodjes of kipspiesjes, 50 tortillarolletjes en chips." },
      { time: "IJs", what: "30 × 0,5 kilo = 15 kilo ijsblokjes, dus 6 zakken van 2,5 kilo." },
      { time: "Bekers", what: "30 × 3 = 90 bekers of glazen, plus 60 servetten." },
      { time: "Taart", what: "30 punten: twee grote taarten of drie gewone." },
    ],
    more: [
      { title: "Rekenvoorbeeld barbecue voor 20 personen", text: "Reken op 16 volwassenen en 4 kinderen. Vlees en vega: 16 × 225 gram plus 4 × 110 gram, samen ongeveer 4,1 kilo. Neem drie salades van elk een kilo, drie stokbroden en twee soorten saus. Zet ook groenten op de barbecue, zoals maiskolven of paprika, dan heb je minder vlees nodig." },
      { title: "Hoeveel koffie en thee?", text: "Bij een middagfeest drinkt de helft van de gasten koffie of thee, vaak twee kopjes. Voor 20 gasten zijn dat 20 kopjes: een grote thermoskan of twee volle koffiezetapparaten. Vergeet melk en suiker niet." },
    ],
    faq: [
      { q: "Hoeveel chips heb je nodig per persoon?", a: "Bij een borrel ongeveer 30 tot 50 gram per persoon, dus een grote zak van 200 gram voor vier tot zes mensen." },
      { q: "Hoeveel flessen frisdrank voor een kinderfeestje?", a: "Reken op twee tot drie bekers per kind. Voor tien kinderen is dat zo'n vier tot vijf liter, dus drie flessen van anderhalve liter plus water." },
    ],
    snacks: ["hollandse-borrelplank", "tortilla-rolletjes", "kipsate-spiesjes"],
    games: [],
  },

  "tuinfeest-organiseren": {
    gallery: [
      P("1588963200960-44cf8e2b6fed", "Schuur met lichtjes en gedekte tafels", "Lichtsnoeren maken van elke tuin een feestlocatie."),
      P("1761157996785-b5b4f42eab2a", "Rieten lampen buiten tussen het groen", "Hang lampen in de bomen voor een zomerse sfeer."),
      P("1611244806964-91d204d4a2a7", "Feest bij zonsondergang", "Plan het hoogtepunt rond zonsondergang."),
      P("1790699592675-5390f1a66127", "Kleurige ballonnenboog op het gras", "Een ballonnenboog bij de ingang: de eerste foto van de dag."),
    ],
    facts: [
      { label: "Beste periode", value: "Mei tot september" },
      { label: "Partytent", value: "Ca. 1 m² per gast" },
      { label: "Licht", value: "1 lichtsnoer per 5 m" },
      { label: "Buren", value: "2 weken vooraf laten weten" },
    ],
    scheduleTitle: "Voorbeeldprogramma: tuinfeest met barbecue",
    schedule: [
      { time: "16.00", what: "Ontvangst met een koud drankje en iets kleins, zoals stokbrood met dips." },
      { time: "17.00", what: "Barbecue aan. Iemand die het leuk vindt wordt barbecuemeester." },
      { time: "18.00", what: "Eten aan een lange tafel of in losse groepjes." },
      { time: "19.30", what: "Spelletjes zoals jeu de boules of een kubb-toernooi." },
      { time: "21.00", what: "Lichtjes aan, muziek iets harder. Vuurkorf aan als het afkoelt." },
      { time: "23.00", what: "Muziek zachter of naar binnen, uit respect voor de buren." },
    ],
    timeline: [
      { when: "6 weken vooraf", todo: ["Datum kiezen", "Partytent reserveren", "Uitnodigen"] },
      { when: "2 weken vooraf", todo: ["Buren laten weten", "Barbecue en houtskool checken", "Lichtsnoeren testen"] },
      { when: "De week ervoor", todo: ["Weerbericht volgen", "Vlees bestellen", "Spelletjes klaarleggen"] },
      { when: "De dag zelf", todo: ["Tent opzetten", "Drank in de koelboxen", "Muggenspray en zonnebrand neerzetten"] },
    ],
    invite:
      "Zomer! Tijd voor een tuinfeest ☀️\n\nZaterdag 27 juni vanaf 16.00 uur\nIn onze tuin: Weidelaan 3, Zwolle\n\nWe steken de barbecue aan, jij neemt je goede humeur mee.\nRegent het? Dan staat er een tent.\nLaat je voor 20 juni weten of je komt?\n\nGroet, Mark en Anouk",
    examples: [
      { emoji: "🌮", title: "Mexicaanse tuinavond", text: "Taco's van de barbecue, nacho's, limoen in de drankjes en kleurige vlaggetjes. Zet een bak met ijs en flesjes neer, dan hoeft niemand te wachten." },
      { emoji: "🏡", title: "Lange tafel met lichtjes", text: "Zet biertafels in één rij, leg er een wit kleed over en hang lichtsnoeren erboven. Met wat bloemen in potjes ziet het eruit als een restaurant." },
      { emoji: "🎯", title: "Tuinspelen-toernooi", text: "Jeu de boules, kubb en ringwerpen in teams. Hang een simpel scorebord op en geef een kleine prijs aan de winnaars." },
    ],
    more: [
      { title: "Hoe groot moet de tent zijn?", text: "Voor staande gasten reken je ongeveer 0,5 tot 1 vierkante meter per persoon, aan tafel zittend 1 tot 1,5. Een tent van 3 bij 6 meter is dus genoeg voor zo'n 18 zittende gasten. Een tent met zijwanden houdt wind en regen buiten." },
      { title: "Muggen en wespen", text: "Zet drankjes met een dekseltje of rietje neer, houd zoete dingen afgedekt en zet citronellakaarsen op tafel. Een paar ventilatoren onder de tent helpen ook: muggen houden niet van wind." },
      { title: "Stroom en verlichting", text: "Gebruik buitenhaspels en leg kabels niet over looproutes. Solar-lampjes zijn handig voor paden en de rand van de tuin. Test alle lichtsnoeren de week ervoor, dan heb je nog tijd om iets te vervangen." },
    ],
    faq: [
      { q: "Tot hoe laat mag muziek in de tuin?", a: "Er is geen vaste landelijke regel; dat verschilt per gemeente. Vaak is het verstandig om na 23.00 uur de muziek zachter te zetten of naar binnen te gaan. Laat de buren het van tevoren weten, of nodig ze uit." },
      { q: "Wat doe je bij regen op een tuinfeest?", a: "Zorg voor een partytent of overkapping waar iedereen onder past. Leg ook een paar paraplu's bij de deur en houd een plek binnen vrij voor als het echt hard gaat." },
    ],
    games: ["jeu-de-boules", "zaklopen", "levend-ganzenbord"],
  },

  "babyshower-organiseren": {
    gallery: [
      P("1554719956-5c151ab80680", "Lichtblauwe ballonnen tegen een witte muur", "Zachte kleuren: lichtblauw, roze, salie of beige."),
      P("1759530539989-79b011a7c7a1", "Tafel met thee, taartjes en gebak", "Een high tea is de populairste vorm voor een babyshower."),
      P("1635874714425-c342060a4c58", "Kraamcadeau met babyspullen", "Een wenslijst voorkomt drie keer dezelfde rompertjes."),
      P("1604668915840-580c30026e5f", "Gele en witte ballonnen op tafel", "Weet je het geslacht niet? Kies geel, wit of groen."),
    ],
    facts: [
      { label: "Wanneer", value: "28 tot 34 weken" },
      { label: "Hoe lang", value: "2 tot 3 uur" },
      { label: "Gasten", value: "10 tot 20" },
      { label: "Wie organiseert", value: "Vriendin of zus" },
    ],
    scheduleTitle: "Voorbeeldmiddag: babyshower van 14.00 tot 17.00 uur",
    schedule: [
      { time: "14.00", what: "Ontvangst met thee, koffie en een mocktail. De aanstaande moeder komt als laatste binnen." },
      { time: "14.30", what: "Eerste spel: babyfoto's raden of de buikomvang schatten." },
      { time: "15.00", what: "High tea: sandwiches, scones, soesjes en fruit." },
      { time: "15.45", what: "Cadeaus uitpakken. Laat iemand bijhouden wie wat gaf, voor de bedankjes." },
      { time: "16.15", what: "Kaartjes met wensen of adviezen voor de ouders schrijven." },
      { time: "16.45", what: "Groepsfoto en afronden." },
    ],
    timeline: [
      { when: "6 weken vooraf", todo: ["Overleggen: verrassing of niet?", "Datum en plek kiezen", "Gastenlijst bij de partner opvragen"] },
      { when: "4 weken vooraf", todo: ["Uitnodiging versturen", "Wenslijst delen", "Thema en kleuren kiezen"] },
      { when: "1 week vooraf", todo: ["Versiering kopen", "Spelletjes voorbereiden", "Taart bestellen"] },
      { when: "De dag ervoor", todo: ["Boodschappen doen", "Sandwiches en soesjes voorbereiden", "Ruimte versieren"] },
    ],
    invite:
      "Er komt een kleintje aan! 🍼\n\nWe vieren dit met een babyshower voor Sanne.\nZondag 10 mei, van 14.00 tot 17.00 uur\nBij Eva thuis: Kastanjelaan 21, Haarlem\n\nIt's a surprise: vertel het niet aan Sanne!\nOp de wenslijst staan cadeau-ideeën.\nLaat je voor 1 mei weten of je komt?\n\nLiefs, Eva",
    examples: [
      { emoji: "🫖", title: "High tea in pastel", text: "Etagères met sandwiches en scones, theepotten en roze of lichtblauwe bloemen. Rustig en gezellig, ideaal voor gemengd gezelschap." },
      { emoji: "🧸", title: "Teddybeer-thema", text: "Beertjes op de taart, beige en bruine ballonnen en een knuffelbeer die iedereen signeert als aandenken." },
      { emoji: "🌿", title: "Botanisch en naturel", text: "Salie, eucalyptus en houten accenten. Geen roze of blauw, dus ook geschikt als het geslacht nog geheim is." },
    ],
    more: [
      { title: "Wat neem je mee naar een babyshower?", text: "Kijk eerst op de wenslijst. Leuke ideeën zijn een luiertaart, een setje rompers in een grotere maat, een badcape, een boekje of iets voor de ouders zelf, zoals een maaltijdbon voor na de bevalling." },
      { title: "Een duo-shower of babyshower voor de vader", text: "Steeds vaker vieren beide ouders samen. Kies dan voor een borrel of barbecue met spelletjes die voor iedereen leuk zijn, zoals een quiz over de ouders. Zo voelt niemand zich buitengesloten." },
    ],
    faq: [
      { q: "Hoeveel weken zwanger geef je een babyshower?", a: "Meestal tussen 28 en 34 weken. Dan is de buik goed te zien, maar is de aanstaande moeder nog niet te moe." },
      { q: "Wat zijn leuke babyshower-spelletjes?", a: "Babyfoto's raden, de buikomvang schatten met een touwtje, babyvoedsel proeven en een quiz over de ouders. Kies er twee of drie, meer is niet nodig." },
    ],
    wishlist: true,
  },

  "vrijgezellenfeest-organiseren": {
    gallery: [
      P("1764165067572-74737b37eaa2", "Drie vrouwen in jaren-20-jurken", "Een dresscode maakt de foto's veel leuker."),
      P("1517263904808-5dc91e3e7044", "Verlichte discoballen", "Eindig de dag met dansen."),
      P("1776530899794-aaaa3b9dd1a1", "Champagne wordt in glazen geschonken", "Een toost op de bruid of bruidegom."),
      P("1485579149621-3123dd979885", "Vintage microfoon op een paarse achtergrond", "Karaoke: altijd een hoogtepunt."),
    ],
    facts: [
      { label: "Wanneer", value: "1 tot 3 maanden voor de bruiloft" },
      { label: "Groep", value: "6 tot 15 personen" },
      { label: "Plannen", value: "3 maanden vooraf" },
      { label: "Kosten", value: "Delen per persoon" },
    ],
    scheduleTitle: "Voorbeelddag: zaterdag van 11.00 tot 1.00 uur",
    schedule: [
      { time: "11.00", what: "Ophalen van de vrijgezel, met blinddoek of een verkleedoutfit." },
      { time: "12.00", what: "Lunch en een quiz over het stel." },
      { time: "14.00", what: "Activiteit, zoals een workshop, sup-tocht of escape room." },
      { time: "17.00", what: "Even bijkomen, omkleden voor de avond." },
      { time: "18.30", what: "Diner met speeches en een filmpje van vrienden." },
      { time: "21.00", what: "Karaoke, een feestzaal of de kroeg in." },
    ],
    timeline: [
      { when: "3 maanden vooraf", todo: ["Overleggen met de partner", "Groepsapp maken", "Datum prikken"] },
      { when: "2 maanden vooraf", todo: ["Programma kiezen", "Activiteiten boeken", "Kosten per persoon doorgeven"] },
      { when: "1 maand vooraf", todo: ["Outfits of shirts bestellen", "Filmpje van vrienden verzamelen", "Vervoer regelen"] },
      { when: "De week ervoor", todo: ["Laatste betalingen", "Draaiboek delen met de groep", "Weer checken"] },
    ],
    invite:
      "Psst… Daan gaat trouwen! 🥂\n\nDat vieren we met een vrijgezellenfeest dat hij niet snel vergeet.\nZaterdag 6 juni, vanaf 11.00 uur tot laat\nVerzamelen: station Utrecht Centraal\n\nDe kosten zijn ongeveer gelijk voor iedereen, details volgen in de groepsapp.\nNiks zeggen tegen Daan!\nLaat je voor 1 mei weten of je erbij bent?",
    examples: [
      { emoji: "🏄", title: "Actieve dag op het water", text: "Suppen of raften in de middag, barbecue aan het water en 's avonds de stad in." },
      { emoji: "🍳", title: "Kookworkshop en diner", text: "Samen een diner koken met een kok, daarna aan tafel met speeches. Rustig maar persoonlijk." },
      { emoji: "🕵️", title: "Escape room en pubquiz", text: "Puzzelen in teams, gevolgd door een quiz over de vrijgezel. Wie kent hem of haar het best?" },
    ],
    more: [
      { title: "Ideeën voor een persoonlijk tintje", text: "Vraag vrienden en familie om een kort filmpje met een boodschap of herinnering. Laat de partner een paar vragen beantwoorden voor een quiz. Bedenk opdrachten die passen bij de vrijgezel, niet om iemand voor schut te zetten maar om samen te lachen." },
    ],
    faq: [
      { q: "Wie organiseert het vrijgezellenfeest?", a: "Meestal de getuigen of beste vrienden. Overleg altijd even met de partner over wat wel en niet kan." },
    ],
    wishlist: false,
  },

  "feest-organiseren-checklist": {
    hero: P("1699730185428-d11054059c7f", "Vrienden vieren feest met confetti en ballonnen"),
    gallery: [
      P("1562050344-f7ad946cee35", "Lange gedekte tafel met kaarsen", "Een mooi gedekte tafel doet meer dan dure versiering."),
      P("1757381133477-306ae6ccc640", "Bos kleurige ballonnen", "Ballonnen: veel effect voor weinig moeite."),
      P("1771420701626-3be8b383d22f", "Gouden lichtjes", "Licht bepaalt de sfeer: dim zodra het donker wordt."),
    ],
    facts: [
      { label: "Begin", value: "6 tot 8 weken vooraf" },
      { label: "Uitnodigen", value: "3 tot 4 weken vooraf" },
      { label: "Boodschappen", value: "1 tot 2 dagen vooraf" },
      { label: "Opruimen", value: "Hulp vragen!" },
    ],
    scheduleTitle: "De dag zelf: zo houd je het overzicht",
    schedule: [
      { time: "Ochtend", what: "Laatste verse boodschappen en ijs halen. Koude hapjes maken." },
      { time: "Middag", what: "Versieren, tafels neerzetten, muziek testen." },
      { time: "1 uur vooraf", what: "Drank koud, hapjes klaar, vuilniszakken op hun plek, jezelf omkleden." },
      { time: "Tijdens", what: "Warme hapjes in rondes. Laat iemand anders de bar doen." },
      { time: "Na afloop", what: "Glas, plastic en restafval apart. De grote schoonmaak de volgende dag." },
    ],
    more: [
      { title: "De tien dingen die mensen het vaakst vergeten", text: "IJsblokjes, een flesopener, genoeg vuilniszakken, wc-papier, verlengsnoeren, een plek voor jassen, water en alcoholvrije drankjes, een EHBO-setje, een plek voor cadeaus en iemand die foto's maakt. In de planner staan ze automatisch op je checklist." },
      { title: "Werk met een draaiboek", text: "Zet op papier wie wat doet en hoe laat. Dat klinkt overdreven, maar het scheelt op de dag zelf heel veel vragen. In de planner maak je met één klik een draaiboek dat je kunt delen met helpers." },
    ],
    faq: [
      { q: "Wat heb je nodig voor een feest thuis?", a: "De basis: genoeg drinken en ijs, hapjes, bekers en servetten, muziek, sfeerverlichting, vuilniszakken en een plek voor jassen. De planner maakt een complete lijst voor jouw feest en aantal gasten." },
    ],
    snacks: ["hollandse-borrelplank", "tortilla-rolletjes", "brownies"],
    games: ["pubquiz", "wie-ben-ik", "photobooth"],
  },

  "budget-voor-een-feest": {
    hero: P("1559456474-507a0d806eb7", "Gekleurde confetti op de vloer"),
    gallery: [
      P("1752630169799-fc5d4b48a922", "Vers gebakken broodjes op een rij", "Zelf maken is vaak de helft goedkoper."),
      P("1604668915840-580c30026e5f", "Gele en witte ballonnen op tafel", "Twee kleuren ballonnen ogen duurder dan een mix."),
      P("1588963200960-44cf8e2b6fed", "Schuur met lichtjes en gedekte tafels", "Lichtsnoeren kun je jaren hergebruiken."),
    ],
    facts: [
      { label: "Grootste post", value: "Eten en drinken" },
      { label: "Reserve", value: "10% achter de hand" },
      { label: "Besparen", value: "Lenen, huren, delen" },
      { label: "Bijhouden", value: "Met de budgetteller" },
    ],
    scheduleTitle: "Voorbeeldverdeling van je budget",
    schedule: [
      { time: "40 tot 50%", what: "Eten en drinken: de grootste post bij bijna elk feest." },
      { time: "15 tot 25%", what: "Locatie of huur, zoals een tent, tafels of een zaaltje." },
      { time: "10 tot 15%", what: "Versiering, servies en sfeerverlichting." },
      { time: "10%", what: "Muziek of entertainment." },
      { time: "10%", what: "Reserve voor de dingen die je vergeet." },
    ],
    examples: [
      { emoji: "🥗", title: "Potluck: iedereen neemt iets mee", text: "Jij zorgt voor de drank en het hoofdgerecht, gasten nemen een salade, toetje of hapje mee. Spreek het af via een lijstje, dan krijg je geen vijf pastasalades.", href: "/wie-neemt-wat-mee" },
      { emoji: "☕", title: "Middag in plaats van avond", text: "Een middagfeest met koffie, taart en een borrel kost veel minder dan een avond met diner en drank tot laat." },
      { emoji: "🔁", title: "Lenen en delen", text: "Vraag in de buurt of familie naar partytenten, biertafels, een koelkast of lichtsnoeren. Veel mensen hebben het staan." },
    ],
    more: [
      { title: "Slim besparen op drank", text: "Kies een of twee soorten wijn in grote hoeveelheid in plaats van veel soorten. Maak een grote kan mocktail of punch: dat is goedkoper dan losse flesjes en het ziet er feestelijk uit. Koop frisdrank in grote flessen en zet water met citroen en munt neer." },
    ],
    faq: [
      { q: "Hoe maak je een begroting voor een feest?", a: "Begin met een totaalbedrag, verdeel dat over eten en drinken, locatie, versiering en entertainment, en houd 10 procent reserve. Noteer elke uitgave meteen; de budgetteller in de planner doet dat voor je." },
    ],
    snacks: ["stokbrood-dips", "tortilla-rolletjes", "popcorn-bar"],
    games: [],
  },

  "uitnodiging-versturen-tips": {
    hero: P("1587052755556-89808205c097", "Rode roos op een envelop"),
    gallery: [
      P("1592903297149-37fb25202dfa", "Wit cadeaupapier met bloemen", "Een papieren kaart voelt extra feestelijk."),
      P("1623638309606-e587fda3fb49", "Gouden sterretjesconfetti", "Strooi wat confetti in de envelop voor een verrassing."),
      P("1689601535474-195d10eca664", "Ballonnen met Happy Birthday", "Laat de stijl van de uitnodiging terugkomen op het feest."),
    ],
    facts: [
      { label: "Gewoon feest", value: "3 tot 4 weken vooraf" },
      { label: "Bruiloft", value: "Save the date 6 maanden vooraf" },
      { label: "Kinderfeest", value: "2 tot 3 weken vooraf" },
      { label: "Herinnering", value: "1 week vooraf" },
    ],
    scheduleTitle: "Checklist: dit zet je op de uitnodiging",
    schedule: [
      { time: "Wie", what: "Wie geeft het feest en wat wordt er gevierd?" },
      { time: "Wanneer", what: "Datum met dag, begin- en eindtijd." },
      { time: "Waar", what: "Volledig adres, en waar je kunt parkeren." },
      { time: "Wat", what: "Dresscode, thema, of er gegeten wordt, of kinderen welkom zijn." },
      { time: "Reageren", what: "Voor welke datum en hoe mensen kunnen laten weten of ze komen." },
      { time: "Cadeaus", what: "Een wenslijst of 'je komst is cadeau genoeg' (als je dat wilt)." },
    ],
    invite:
      "Je bent van harte uitgenodigd! 🥂\n\nOp zaterdag 12 september vieren we ons 10-jarig jubileum.\nVanaf 15.00 uur, in Restaurant De Molen, Molenweg 2, Zeist.\nParkeren kan gratis naast het restaurant.\n\nDresscode: zomers chic.\nLaat je via de knop hieronder voor 1 september weten of je erbij bent?\n\nWe hopen je te zien!\nTom en Fleur",
    examples: [
      { emoji: "📱", title: "Digitaal via WhatsApp", text: "Snel, gratis en je ziet meteen wie heeft gelezen. Met een aanmeldknop houd je de gastenlijst bij zonder zelf te tellen.", href: "/uitnodiging" },
      { emoji: "✉️", title: "Papieren kaart", text: "Voor een bruiloft, jubileum of 50e verjaardag maakt een echte kaart indruk. Stuur er eventueel een digitale herinnering achteraan." },
      { emoji: "🎟️", title: "Creatief: een ticket of puzzel", text: "Een uitnodiging als bioscoopkaartje, boardingpass of puzzel. Leuk bij een themafeest of verrassingsfeest." },
    ],
    faq: [
      { q: "Hoe vraag je om een reactie op een uitnodiging?", a: "Zet er een duidelijke datum op ('laat je voor 1 mei weten of je komt?') en een makkelijke manier om te reageren, zoals een aanmeldknop of een appje. Stuur een week voor die datum een vriendelijke herinnering." },
      { q: "Zet je 'geen cadeaus' op de uitnodiging?", a: "Dat mag. Schrijf het vriendelijk, bijvoorbeeld 'je komst is het mooiste cadeau'. Wil je wel iets, dan kun je een wenslijst of een bijdrage voor een groter cadeau noemen." },
    ],
    games: [],
    snacks: [],
    wishlist: true,
  },

  "50-jaar-feest-organiseren": {
    hero: P("1791600158462-ab9a93c248d4", "Gouden ballonnen in de vorm van 50"),
    gallery: [
      P("1604668915840-580c30026e5f", "Feestelijke wand met gouden en witte ballonnen en een 50", "Goud en wit: dé kleuren voor een 50e verjaardag."),
      P("1580657274234-7339717f4541", "Champagne wordt in glazen geschonken", "Een toost op een halve eeuw."),
      P("1586718520704-f7f9db04b8c0", "Gedekte tafel met kristallen glazen", "Kies je een diner, dan maakt een mooie tafel het af."),
    ],
    facts: [
      { label: "Uitnodigen", value: "6 weken vooraf" },
      { label: "Pop", value: "Abraham of Sarah in de tuin" },
      { label: "Kleuren", value: "Goud, zwart, wit" },
      { label: "Gasten", value: "Vaak 40 tot 80" },
    ],
    scheduleTitle: "Voorbeeldavond: 50 jaar feest in een zaaltje",
    schedule: [
      { time: "19.30", what: "Ontvangst met een glas bubbels. De jarige wordt binnengeleid (bij een verrassing: lichten uit!)." },
      { time: "20.00", what: "Welkomstwoord en een korte speech van partner of kinderen." },
      { time: "20.30", what: "Buffet of walking dinner." },
      { time: "21.30", what: "Fotopresentatie of quiz over 50 jaar leven." },
      { time: "22.00", what: "Taart aansnijden en dansen op muziek uit het geboortejaar." },
      { time: "0.30", what: "Afsluiting met een late snack." },
    ],
    timeline: [
      { when: "3 maanden vooraf", todo: ["Verrassing of niet?", "Zaal of locatie reserveren", "Gastenlijst maken"] },
      { when: "6 weken vooraf", todo: ["Uitnodiging versturen", "Catering kiezen", "Foto's verzamelen"] },
      { when: "2 weken vooraf", todo: ["Abraham of Sarah regelen", "Speeches afstemmen", "Muziek of dj boeken"] },
      { when: "De week ervoor", todo: ["Definitief aantal doorgeven", "Versiering en taart", "Draaiboek delen"] },
    ],
    invite:
      "Peter heeft Abraham gezien! 🎉\n\nDat vieren we met een feest vol goede muziek, lekker eten en oude verhalen.\nZaterdag 3 oktober, vanaf 19.30 uur\nZaal De Linde, Kerkstraat 5, Ede\n\nHet is een verrassing: mondje dicht!\nNeem een foto of herinnering mee voor de fotomuur.\nLaat je voor 20 september weten of je komt?",
    examples: [
      { emoji: "🎶", title: "Feest in de stijl van het geboortejaar", text: "Muziek, kleding en hapjes uit de jaren 70 of 80. Vraag gasten om in stijl te komen en draai de hits van toen." },
      { emoji: "📸", title: "Fotomuur met 50 foto's", text: "Hang een foto van elk levensjaar aan een lijn met knijpers. Een gespreksonderwerp voor de hele avond." },
      { emoji: "🍷", title: "Diner met familie", text: "Liever kleiner? Een diner met de naaste familie en een paar vrienden, met speeches tussen de gangen door." },
    ],
    more: [
      { title: "Abraham of Sarah regelen", text: "Een pop in de voortuin is traditie. Je kunt er een huren, kopen of zelf maken van oude kleren en stro. Zet er een bord bij met naam en leeftijd. Maak er een foto van met de jarige, dat is altijd een leuk moment." },
      { title: "Ideeën voor een speech", text: "Houd het kort: drie tot vijf minuten. Vertel twee of drie anekdotes, eindig met een wens voor de komende jaren en een toost. Met de teksthulp op deze site maak je in een paar minuten een opzet." },
    ],
    faq: [
      { q: "Wat geef je iemand die 50 wordt?", a: "Iets wat bij de persoon past: een beleving zoals een etentje of uitje, een fotoboek met herinneringen, of een cadeau dat met 50 te maken heeft. Op de cadeaupagina staan meer ideeën." },
    ],
    gifts: ["cadeau-abraham-sarah"],
    games: ["fotoquiz-jarige", "pubquiz", "photobooth"],
    wishlist: true,
  },

  "18-jaar-feest-organiseren": {
    hero: P("1758870041148-31d28fdf34d9", "Verlicht cijfer 18 met ballonnen"),
    gallery: [
      P("1617298748161-f59f6096f130", "Glimmende discobollen", "Een discobal en een paar lampjes: meer heb je niet nodig."),
      P("1766258959691-3aea033fda2c", "Gekleurde neonbuizen in het donker", "Neon en blacklight maken van een schuur een club."),
      P("1572037958571-83764a7e4f9e", "Twee lichtstaafjes in het donker", "Glowsticks: goedkoop en iedereen wil er een."),
    ],
    facts: [
      { label: "Leeftijd", value: "16 tot 18 jaar" },
      { label: "Gasten", value: "20 tot 50 vrienden" },
      { label: "Tijd", value: "20.00 tot 1.00 uur" },
      { label: "Alcohol", value: "Alleen 18+" },
    ],
    scheduleTitle: "Voorbeeldavond: 18 jaar feest in de schuur of een zaaltje",
    schedule: [
      { time: "20.00", what: "Deur open, polsbandjes voor wie 18 is (als er alcohol is)." },
      { time: "20.30", what: "Muziek aan, snacks en mocktails op tafel." },
      { time: "21.30", what: "Taart en 'lang zal ze leven', met een korte toost." },
      { time: "22.00", what: "Dansen, photobooth of karaoke." },
      { time: "23.30", what: "Late snack: pizza, tosti's of friet." },
      { time: "1.00", what: "Muziek uit, vervoer naar huis gecheckt." },
    ],
    invite:
      "Ik word 18! 🥳\n\nKom je het vieren?\nVrijdag 20 november, 20.00 tot 1.00 uur\nIn de feestschuur, Boerderijweg 4, Barneveld\n\nDresscode: alles wat glimt ✨\nLaat je via de link weten of je komt? Dan weet ik hoeveel pizza ik moet bestellen.\n\nNoor",
    examples: [
      { emoji: "🪩", title: "Glitter- en discofeest", text: "Zilver, glitters, een discobal en een dj of goede speakers. Simpel thema, iedereen kan meedoen." },
      { emoji: "🎬", title: "Hollywood-avond", text: "Rode loper bij de deur, een photobooth met lijst en een prijs voor de beste outfit." },
      { emoji: "🏕️", title: "Buitenfeest met vuurkorf", text: "Voor een zomerverjaardag: lichtsnoeren, een vuurkorf, marshmallows en een speaker in de tuin." },
    ],
    more: [
      { title: "Afspraken met ouders", text: "Spreek af wie er aanwezig is van de volwassenen, tot hoe laat het feest duurt en hoe iedereen naar huis gaat. Een ouder op de achtergrond, die niet op de dansvloer staat, maakt het voor iedereen relaxter." },
    ],
    faq: [
      { q: "Wat doe je op een 18e verjaardag?", a: "Populair zijn een feest in een schuur of zaaltje, uit eten met vrienden, een festivalbezoek of een weekendje weg. Kies wat bij de jarige past." },
    ],
    games: ["karaoke", "photobooth", "weerwolven"],
    wishlist: true,
  },

  "eerste-verjaardag-vieren": {
    hero: P("1516668557604-c8e814fdb184", "Peuter blaast de kaarsjes op de taart uit"),
    gallery: [
      P("1774041553363-91587c367692", "Mandje met een 'ONE'-slinger en een knuffelbeer", "Een simpele 'één'-slinger maakt de foto compleet."),
      P("1778283222098-da1f8fc1e5ea", "Baby in een dinosauruspak", "Een thema? Dan kleedt de jarige zich ook in stijl."),
      P("1486427944299-d1955d23e34d", "Cupcakes met glazuur en sprinkles", "Cupcakes zijn makkelijker te eten voor kleine handjes."),
      P("1554719956-5c151ab80680", "Lichtblauwe ballonnen tegen een witte muur", "Hang ballonnen hoog, buiten bereik van de jarige."),
    ],
    facts: [
      { label: "Hoe lang", value: "1,5 tot 2 uur" },
      { label: "Tijd", value: "Na het middagslaapje" },
      { label: "Gasten", value: "Vooral familie" },
      { label: "Hoogtepunt", value: "De smashcake" },
    ],
    scheduleTitle: "Voorbeeldmiddag: eerste verjaardag van 15.30 tot 17.30 uur",
    schedule: [
      { time: "15.30", what: "Gasten komen binnen, de jarige is net wakker en uitgerust." },
      { time: "15.45", what: "Koffie, thee en iets lekkers voor de volwassenen." },
      { time: "16.15", what: "Smashcake: de jarige mag de taart 'aanvallen'. Camera klaar!" },
      { time: "16.30", what: "Badje of schone kleren, en cadeautjes openen (vaak doen de ouders dat)." },
      { time: "17.00", what: "Hartige hapjes voor groot en klein, een groepsfoto." },
      { time: "17.30", what: "Afronden voor het avondritueel begint." },
    ],
    invite:
      "Onze kleine Mila wordt 1! 🎈\n\nVier je het met ons mee?\nZondag 22 maart, van 15.30 tot 17.30 uur\nBij ons thuis: Fluitenbergstraat 9, Leiden\n\nEr is taart (vooral voor Mila om in te graaien).\nBen je er bij? Laat het ons weten.\n\nLiefs, Tim, Sara en Mila",
    examples: [
      { emoji: "🧁", title: "Smashcake-fotoshoot", text: "Een klein taartje zonder suikerglazuur, een kleed op de grond en een paar ballonnen als achtergrond. De foto's zijn goud waard." },
      { emoji: "🌼", title: "Picknick in het park", text: "Kleden op het gras, een paar manden met eten en een speelkleed voor de kleintjes. Weinig opruimwerk." },
      { emoji: "📷", title: "Fotomuur 'mijn eerste jaar'", text: "Een foto van elke maand aan een lijntje: ouders, opa's en oma's genieten ervan." },
    ],
    more: [
      { title: "Cadeaus voor een eenjarige", text: "Speelgoed om op te staan of te duwen, stapelbekers, houten puzzels, badspeelgoed of een boekje met flapjes. Een wenslijst helpt familie om niet allemaal hetzelfde te kopen. Ook populair: een bijdrage voor een spaarrekening of een groter cadeau." },
    ],
    faq: [
      { q: "Wat is een smashcake?", a: "Een klein taartje dat speciaal voor de jarige is, om met de handen in te graaien. Maak hem met weinig suiker, bijvoorbeeld van banaan en yoghurt. De foto's zijn de reden dat het zo populair is." },
    ],
    gifts: ["cadeau-eerste-verjaardag"],
    games: ["babyfoto-raden"],
    snacks: ["mini-sandwiches", "fruitspiesjes-regenboog", "cupcakes"],
    wishlist: true,
  },

  "housewarming-organiseren": {
    gallery: [
      P("1729838809728-48566c1ef0e9", "Hand met een klein huisje", "Een nieuw huis is een feestje waard."),
      P("1772797583328-f83bc3f94f80", "Lichte woonkamer met hout", "Laat het huis zelf de versiering zijn."),
      P("1641910532059-ad684fd3049c", "Woonkamer met open haard", "In de winter: kaarsjes en de haard aan."),
    ],
    facts: [
      { label: "Wanneer", value: "1 tot 3 maanden na de verhuizing" },
      { label: "Vorm", value: "Inloop of borrel" },
      { label: "Hoe lang", value: "3 tot 4 uur" },
      { label: "Extra", value: "Rondleiding" },
    ],
    scheduleTitle: "Voorbeeld: inloop-housewarming van 15.00 tot 19.00 uur",
    schedule: [
      { time: "15.00", what: "Deur open. Gasten lopen in en uit, je hoeft niet iedereen tegelijk te ontvangen." },
      { time: "15.30", what: "Rondleidingen in groepjes, elk half uur." },
      { time: "16.30", what: "Borrelplank, bitterballen en een glas wijn." },
      { time: "17.30", what: "Buren komen langs (als je ze hebt uitgenodigd)." },
      { time: "19.00", what: "Afronden. Wie blijft, helpt met opruimen en eet een pizza mee." },
    ],
    invite:
      "We zijn verhuisd! 🏡\n\nKom ons nieuwe huis bekijken en een glas met ons drinken.\nZaterdag 7 februari, inloop van 15.00 tot 19.00 uur\nNieuw adres: Beukenhof 14, Nijmegen\n\nKom wanneer het jou uitkomt.\nCadeautip: een plantje of iets lekkers is meer dan genoeg.\n\nTot snel! Ruben en Ilse",
    examples: [
      { emoji: "🧀", title: "Borrel met de buren", text: "Een kaartje in de bus bij de buren en een borrel in de tuin of op de stoep. De makkelijkste manier om kennis te maken." },
      { emoji: "🍕", title: "Pizza en pakketjes", text: "Nog niet helemaal ingericht? Bestel pizza, leg kussens neer en maak er een ongedwongen avond van." },
      { emoji: "🪴", title: "Plantenfeest", text: "Vraag gasten om een stekje of plantje mee te nemen. Zo krijgt je nieuwe huis meteen een groene, persoonlijke start." },
    ],
    more: [
      { title: "Buren uitnodigen", text: "Het is een leuk gebaar en het voorkomt klachten over geluid of parkeren. Een kaartje in de bus is genoeg. Je hoeft ze niet het hele feest te houden: een inloopmoment werkt goed." },
    ],
    faq: [
      { q: "Hoe lang na de verhuizing geef je een housewarming?", a: "Meestal binnen een tot drie maanden, als de dozen uitgepakt zijn en het huis een beetje af is." },
    ],
    gifts: ["housewarming-cadeau"],
    wishlist: true,
  },

  "gender-reveal-organiseren": {
    gallery: [
      P("1584890132374-d69d5d01483e", "Kleurige confetti tegen de blauwe lucht", "Confetti-kanonnen zijn spannend en veilig."),
      P("1554719956-5c151ab80680", "Lichtblauwe ballonnen tegen een witte muur", "Laat gasten raden met blauw of roze."),
      P("1612460394261-531774bf9910", "Boeket met roze en witte bloemen", "Roze en wit, of blauw en wit: houd het zacht."),
    ],
    facts: [
      { label: "Wanneer", value: "Na de 20-wekenecho" },
      { label: "Hoe lang", value: "1,5 tot 2 uur" },
      { label: "Gasten", value: "Familie en vrienden" },
      { label: "Onthulling", value: "Veilig en zonder vuur" },
    ],
    scheduleTitle: "Voorbeeldmiddag: gender reveal in de tuin",
    schedule: [
      { time: "14.00", what: "Ontvangst. Gasten kiezen een kant: roze of blauw (sticker of lintje)." },
      { time: "14.30", what: "Spelletjes zoals babyfoto's raden en voorspellingen invullen." },
      { time: "15.15", what: "Iedereen klaar met telefoons: aftellen en de onthulling!" },
      { time: "15.30", what: "Taart aansnijden (met de kleur van binnen) en proosten." },
      { time: "16.00", what: "Gezellig napraten met hapjes en drankjes." },
    ],
    invite:
      "Jongen of meisje? 💙💗\n\nWij weten het nog niet, maar dat gaat veranderen!\nKom je mee raden en het samen ontdekken?\nZaterdag 9 mei, 14.00 uur\nBij ons in de tuin: Akkerweg 5, Assen\n\nKom in het roze of blauw, net wat jij denkt!\n\nLiefs, Joris en Femke",
    examples: [
      { emoji: "🎂", title: "Taart met een verrassing", text: "Laat de bakker de binnenkant roze of blauw kleuren. Alleen de bakker weet het, tot het eerste stuk eruit komt." },
      { emoji: "🎈", title: "Ballon met confetti", text: "Een grote zwarte ballon gevuld met roze of blauwe confetti. Prik hem samen kapot." },
      { emoji: "📦", title: "Doos met ballonnen", text: "Een grote doos die je opent, waarna roze of blauwe heliumballonnen omhoog zweven. Zet de ballonnen wel vast aan een lint, zodat ze niet wegvliegen." },
    ],
    more: [
      { title: "Veilig onthullen", text: "Gebruik geen vuurwerk, rookbommen of andere dingen met vuur: daar zijn ongelukken en zelfs bosbranden mee gebeurd. Kies voor confetti, een taart, ballonnen in een doos of gekleurde slingers. Laat heliumballonnen niet los, want ze komen als afval in de natuur terecht." },
    ],
    faq: [
      { q: "Hoe kom je het geslacht te weten zonder het zelf te zien?", a: "Vraag de echoscopist om het op een briefje te schrijven en in een envelop te doen. Geef die envelop aan de bakker of een vriend die de onthulling voorbereidt." },
    ],
    wishlist: true,
  },

  "afscheidsfeest-organiseren": {
    gallery: [
      P("1473186578172-c141e6798cf4", "Twee blauwe strandstoelen aan het water", "Met pensioen: tijd voor rust en vrije dagen."),
      P("1580657274234-7339717f4541", "Champagne wordt in glazen geschonken", "Een toost op alle jaren samen."),
      P("1636231945376-3d40fdcbc462", "Geslaagdenhoed met kwast", "Ook een afstudeer- of geslaagdenfeest is een afscheid."),
    ],
    facts: [
      { label: "Speech", value: "3 tot 5 minuten" },
      { label: "Uitnodigen", value: "4 tot 6 weken vooraf" },
      { label: "Vorm", value: "Borrel of lunch" },
      { label: "Extra", value: "Herinneringenboek" },
    ],
    scheduleTitle: "Voorbeeld: afscheidsborrel op het werk",
    schedule: [
      { time: "16.00", what: "Inloop met drankjes en hapjes." },
      { time: "16.30", what: "Speech van de leidinggevende of een collega." },
      { time: "16.45", what: "Cadeau en herinneringenboek overhandigen." },
      { time: "17.00", what: "Woord van de vertrekker zelf." },
      { time: "17.15", what: "Fotoquiz of filmpje met herinneringen." },
      { time: "18.30", what: "Afronden of samen uit eten." },
    ],
    invite:
      "Na 32 jaar gaat Ans met pensioen! 🌴\n\nWe nemen afscheid met een borrel, en jij mag er niet bij ontbreken.\nVrijdag 26 juni, vanaf 16.00 uur\nIn de kantine, Industrieweg 10, Apeldoorn\n\nWil je een herinnering of foto delen voor het herinneringenboek?\nStuur hem voor 15 juni naar Peter.",
    examples: [
      { emoji: "📖", title: "Herinneringenboek", text: "Vraag collega's een pagina te maken met een foto, een anekdote of een wens. Bind het in een mooi album." },
      { emoji: "🎬", title: "Filmpje van collega's", text: "Korte boodschappen van oud-collega's, klanten en familie, gemonteerd tot een filmpje van een paar minuten." },
      { emoji: "🍽️", title: "Afscheidslunch", text: "Liever kleiner? Een lunch met het eigen team, met een cadeau en een paar woorden." },
    ],
    more: [
      { title: "Een afscheid van school of een verhuizing", text: "Ook als iemand verhuist naar het buitenland of gaat studeren is een afscheidsfeest mooi. Geef gasten kaartjes om een wens of advies op te schrijven en geef die mee in een doosje." },
    ],
    faq: [
      { q: "Wie organiseert een afscheidsfeest op het werk?", a: "Vaak de leidinggevende, HR of een paar collega's. Overleg met de vertrekker wat hij of zij prettig vindt: niet iedereen houdt van een grote speech." },
    ],
  },

  "jubileumfeest-organiseren": {
    gallery: [
      P("1606800052052-a08af7148866", "Twee gouden trouwringen", "Goud voor 50 jaar, zilver voor 25."),
      P("1536392706976-e486e2ba97af", "Lange dinertafel met bloemen", "Een diner met de hele familie aan één tafel."),
      P("1529516222410-a269d812f320", "Witte rozen met waxinelichtjes", "Bloemen en kaarsjes in de kleur van het jubileum."),
    ],
    facts: [
      { label: "12,5 jaar", value: "Koperen" },
      { label: "25 jaar", value: "Zilveren" },
      { label: "40 jaar", value: "Robijnen" },
      { label: "50 jaar", value: "Gouden" },
    ],
    scheduleTitle: "Voorbeeldmiddag: 40 jaar getrouwd",
    schedule: [
      { time: "13.00", what: "Ontvangst van familie met koffie en gebak." },
      { time: "13.30", what: "Speech van de kinderen, met foto's van vroeger." },
      { time: "14.00", what: "Spel: het schoenenspel of een quiz over het stel." },
      { time: "15.00", what: "Borrel met hapjes voor de wat bredere kring." },
      { time: "17.30", what: "Diner met de naaste familie." },
    ],
    invite:
      "40 jaar getrouwd! ❤️\n\nWij, Henk en Marja, vieren dit graag met jullie.\nZaterdag 19 september, vanaf 13.00 uur\nRestaurant 't Hooge Huys, Dorpsplein 1, Putten\n\nJullie aanwezigheid is ons mooiste cadeau.\nLaat je voor 1 september weten of je komt?",
    examples: [
      { emoji: "💍", title: "Huwelijksfoto opnieuw maken", text: "Laat het stel poseren zoals op de trouwfoto, eventueel in dezelfde stijl kleding. Zet de oude en nieuwe foto naast elkaar." },
      { emoji: "🎲", title: "Bingo met familieherinneringen", text: "Een bingo met hokjes vol herinneringen of uitspraken van het stel. Leuk voor alle leeftijden.", href: "/bingo" },
      { emoji: "🚌", title: "Dagje uit met de familie", text: "Een boottocht, een rondrit of een bezoek aan de plek waar het stel elkaar ontmoette." },
    ],
    more: [
      { title: "Alle jubilea op een rij", text: "1 jaar: katoenen. 5 jaar: houten. 10 jaar: tinnen. 12,5 jaar: koperen. 15 jaar: kristallen. 20 jaar: porseleinen. 25 jaar: zilveren. 30 jaar: parelen. 35 jaar: linnen. 40 jaar: robijnen. 45 jaar: saffieren. 50 jaar: gouden. 55 jaar: smaragden. 60 jaar: diamanten. Gebruik de kleur of het materiaal in de versiering en het cadeau." },
    ],
    faq: [
      { q: "Wat geef je bij een 40-jarig huwelijksjubileum?", a: "Iets met robijnrood, een beleving zoals een etentje of dagje weg, of een fotoboek met 40 jaar herinneringen. Kinderen geven vaak samen één groter cadeau." },
    ],
  },

  "communiefeest-organiseren": {
    hero: P("1612460394261-531774bf9910", "Boeket met roze en witte bloemen"),
    gallery: [
      P("1473973916745-60839aebf06b", "Witte bloemen op tafel", "Wit en groen: rustig en feestelijk."),
      P("1759530539989-79b011a7c7a1", "Tafel met thee en gebak", "Een lunch of high tea na de viering."),
      P("1592903297149-37fb25202dfa", "Wit cadeaupapier met bloemen", "Cadeaus inpakken in wit of pastel."),
    ],
    facts: [
      { label: "Leeftijd", value: "7 tot 8 jaar" },
      { label: "Wanneer", value: "Meestal april tot juni" },
      { label: "Na de viering", value: "Lunch of brunch" },
      { label: "Kleuren", value: "Wit, goud, pastel" },
    ],
    scheduleTitle: "Voorbeelddag: communie op zondag",
    schedule: [
      { time: "10.00", what: "Viering in de kerk." },
      { time: "11.30", what: "Thuis of in een zaaltje: koffie en gebak." },
      { time: "12.30", what: "Lunch of brunch met familie." },
      { time: "13.30", what: "Programma voor de kinderen: speurtocht, springkussen of knutselen." },
      { time: "15.00", what: "Taart en cadeautjes." },
      { time: "16.30", what: "Afronden met een groepsfoto." },
    ],
    invite:
      "Op zondag 17 mei doet Lucas zijn Eerste Heilige Communie ✨\n\nDat willen we graag met jullie vieren.\nNa de viering (rond 11.30 uur) ben je welkom bij ons thuis: Pastoorslaan 7, Venlo\n\nLaat je voor 3 mei weten of je erbij bent?\n\nHartelijke groet, familie Janssen",
    examples: [
      { emoji: "🕊️", title: "Wit-groene tuinlunch", text: "Witte tafelkleden, groen in vaasjes en een lange tafel in de tuin. Met een springkussen voor de kinderen." },
      { emoji: "🧁", title: "Brunch met cupcakes", text: "Croissants, fruitspiesjes, mini-sandwiches en cupcakes met een kruisje of duif in suiker." },
      { emoji: "🌸", title: "Lentefeest", text: "Een feest zonder kerk, voor kinderen die niet gedoopt zijn: met bloemen, lente en een eigen ceremonie in de tuin." },
    ],
    more: [
      { title: "Cadeaus voor de communie", text: "Een sieraad met een naam of kruisje, een kinderbijbel, een fotoalbum of een bijdrage voor iets groters, zoals een fiets. Veel families maken een wenslijst, zodat opa's, oma's, ooms en tantes elk iets anders kopen." },
    ],
    faq: [
      { q: "Wat zet je op een communie-uitnodiging?", a: "De naam van het kind, datum en tijd van de viering, waar het feest daarna is en of mensen bij de viering welkom zijn of alleen bij het feest." },
    ],
    gifts: ["cadeau-communie"],
    wishlist: true,
  },

  "themafeest-organiseren": {
    gallery: [
      P("1764172321810-477e87ee95b7", "Jaren-20-outfits met veren en parels", "Great Gatsby: veren, parels en glitter."),
      P("1790015527670-375a105c6cea", "Feestgangers in kleurrijke jaren-80-outfits", "Jaren 80: felle kleuren en zweetbandjes."),
      P("1773146916297-c9f61093c308", "Tropisch feest met bloemenkransen", "Tropisch: bloemenkransen en ananas."),
      P("1671221767273-943f75c891f9", "Mensen in foute kersttruien", "Fout feest: hoe lelijker, hoe beter."),
    ],
    facts: [
      { label: "Uitnodigen", value: "4 tot 6 weken vooraf" },
      { label: "Populair", value: "Jaren 80, Gatsby, fout" },
      { label: "Prijs", value: "Voor het beste kostuum" },
      { label: "Tip", value: "Een verkleedmand bij de deur" },
    ],
    scheduleTitle: "Voorbeeldavond: jaren-80-feest",
    schedule: [
      { time: "20.00", what: "Ontvangst met een neon-cocktail en polsbandjes." },
      { time: "20.30", what: "Muziekquiz: raad de jaren-80-hit." },
      { time: "21.30", what: "Fotomoment in de photobooth met cassettes en zonnebrillen." },
      { time: "22.00", what: "Verkiezing van het beste kostuum." },
      { time: "22.30", what: "Dansen op de grootste hits." },
      { time: "0.30", what: "Afsluiter: het laatste nummer kiest de winnaar." },
    ],
    invite:
      "Back to the 80's! 📼\n\nTrek je neonkleuren, schoudervullingen en zweetbandjes aan.\nZaterdag 14 november, vanaf 20.00 uur\nFeestzaal Het Anker, Havenkade 1, Harderwijk\n\nEr is een prijs voor het beste kostuum!\nLaat je voor 1 november weten of je komt?",
    examples: [
      { emoji: "🥂", title: "Great Gatsby", text: "Zwart, goud en veren. Champagne in coupes, jazzmuziek en een fotohoek met een gouden lijst." },
      { emoji: "🌴", title: "Tropical", text: "Bloemenkransen bij de deur, ananas als decoratie, cocktails met parasolletjes en zomerse muziek." },
      { emoji: "🤡", title: "Fout feest", text: "Foute truien, foute muziek, foute hapjes zoals frikandellen en blokjes kaas met een vlaggetje." },
    ],
    more: [
      { title: "Een thema dat iedereen kan volgen", text: "Kies een thema waarvoor je niet per se iets hoeft te kopen. 'Iets met goud', 'in het wit' of 'je geboortejaar' kan iedereen uit de kast halen. Wil je een uitgebreider thema, geef dan op de uitnodiging ideeën en links naar verkleedspullen." },
    ],
    faq: [
      { q: "Hoe zorg je dat iedereen verkleed komt?", a: "Kondig het ruim van tevoren aan, geef simpele ideeën en zet een prijs neer voor het beste kostuum. Een mand met verkleedspullen bij de deur helpt mensen die het vergeten zijn." },
    ],
  },

  "bruiloft-organiseren": {
    gallery: [
      P("1606800052052-a08af7148866", "Twee gouden trouwringen", "De ringen: kies ze minstens drie maanden vooraf."),
      P("1768594238792-95da17eb1fd2", "Bohemian feesttafels met gedrapeerde stoffen", "Boho: stoffen, pampas en veel kaarsjes."),
      P("1562050344-f7ad946cee35", "Lange gedekte tafel met kaarsen", "Lange tafels geven een gezellig diner."),
      P("1771211908285-2ec8925f37d3", "Houten schuur met boog en lichtsnoeren", "Een schuur of boerderij als trouwlocatie."),
    ],
    facts: [
      { label: "Beginnen", value: "9 tot 12 maanden vooraf" },
      { label: "Gemeente", value: "Melding: uiterlijk 2 weken vooraf" },
      { label: "Save the date", value: "6 maanden vooraf" },
      { label: "Uitnodiging", value: "2 tot 3 maanden vooraf" },
    ],
    scheduleTitle: "Voorbeelddraaiboek van de trouwdag",
    schedule: [
      { time: "10.00", what: "Visagie en aankleden, fotograaf maakt voorbereidingsfoto's." },
      { time: "12.30", what: "First look en fotoshoot." },
      { time: "14.00", what: "Ceremonie." },
      { time: "15.00", what: "Toost, taart en felicitaties." },
      { time: "17.30", what: "Diner met speeches tussen de gangen." },
      { time: "20.30", what: "Avondfeest: openingsdans en daarna de dansvloer op." },
      { time: "0.30", what: "Late night snack en afsluiting." },
    ],
    invite:
      "Wij gaan trouwen! 💍\n\nNoa & Sven\nVrijdag 11 september\nCeremonie om 14.00 uur, feest vanaf 20.30 uur\nLandgoed De Hoeve, Hoeveweg 3, Lochem\n\nDresscode: zomers feestelijk.\nWil je voor 1 juli laten weten of je erbij bent?\n\nWe kunnen niet wachten om dit met je te vieren!",
    examples: [
      { emoji: "🌾", title: "Boerderijbruiloft", text: "Een schuur met lichtsnoeren, lange houten tafels, veldbloemen en een foodtruck als avondsnack." },
      { emoji: "🏛️", title: "Klein en intiem", text: "Alleen familie en beste vrienden: een ceremonie in het stadhuis en een diner in een mooi restaurant." },
      { emoji: "🌿", title: "Tuinbruiloft", text: "Trouwen in eigen tuin of die van familie, met een tent, een lange tafel en muziek van een band." },
    ],
    more: [
      { title: "Taken voor getuigen en ceremoniemeester", text: "Een ceremoniemeester houdt de planning in de gaten, vangt leveranciers op en kondigt speeches aan. Getuigen zetten hun handtekening, maar helpen vaak ook met het vrijgezellenfeest en de speeches. Geef ze het draaiboek, dan kunnen jullie genieten." },
    ],
    faq: [
      { q: "Wat kost een bruiloft gemiddeld?", a: "Dat verschilt sterk per aantal gasten, locatie en wensen. Begin met een totaalbudget en verdeel het over de grote posten: locatie en eten, kleding, fotograaf, muziek en versiering." },
    ],
    gifts: ["huwelijkscadeau"],
    wishlist: true,
  },

  "buurtfeest-organiseren": {
    gallery: [
      P("1721751081993-70d0f67bb6a2", "Straat met vlaggen uit de ramen", "Vlaggetjes door de straat: meteen feest."),
      P("1771681228863-4cb8ecfe0265", "Kinderen spelen bij kleurige spelkraampjes", "Spelletjes voor de kinderen houden iedereen langer."),
      P("1651510351723-0f33da2eda38", "Oranje vlaggetjes in de straat", "Leen vlaggenlijnen bij elkaar."),
      P("1752630169799-fc5d4b48a922", "Vers gebakken broodjes op een rij", "Iedereen neemt iets mee: zo ontstaat een buffet."),
    ],
    facts: [
      { label: "Vergunning", value: "8 tot 12 weken vooraf" },
      { label: "Kosten", value: "Delen per huishouden" },
      { label: "Organisatie", value: "Groepje van 3 tot 5" },
      { label: "Voor wie", value: "Jong en oud" },
    ],
    scheduleTitle: "Voorbeeldprogramma: buurtfeest op zaterdag",
    schedule: [
      { time: "13.00", what: "Straat afsluiten, tafels en tent neerzetten (samen opbouwen)." },
      { time: "14.00", what: "Kinderspelen: zaklopen, spijkerpoepen, schminken." },
      { time: "16.00", what: "Taart of koffie met iets lekkers van de buren." },
      { time: "17.00", what: "Barbecue of buffet waar iedereen iets voor meeneemt." },
      { time: "19.00", what: "Muziek, een buurtquiz of jeu de boules voor de volwassenen." },
      { time: "22.00", what: "Afronden en samen opruimen." },
    ],
    timeline: [
      { when: "3 maanden vooraf", todo: ["Organisatiegroepje vormen", "Datum kiezen", "Vergunning of melding aanvragen"] },
      { when: "6 weken vooraf", todo: ["Briefje in de bus", "Kosten en bijdrage bepalen", "Tent en tafels regelen"] },
      { when: "2 weken vooraf", todo: ["Wie neemt wat mee?", "Spelletjes en prijzen", "Muziek regelen"] },
      { when: "De dag zelf", todo: ["Straat afsluiten", "Samen opbouwen", "Samen opruimen"] },
    ],
    invite:
      "Buurtfeest in de Rozenstraat! 🎉\n\nZaterdag 13 juni, van 13.00 tot 22.00 uur\nOp straat tussen nummer 1 en 40\n\nSpelletjes voor de kinderen, barbecue voor iedereen.\nBijdrage per huishouden: in de groepsapp.\nWil je helpen of iets meenemen? Vul het lijstje in!\n\nGroeten van de feestcommissie",
    examples: [
      { emoji: "🍲", title: "Wereldbuffet", text: "Elk huishouden maakt een gerecht uit zijn eigen keuken of land. Een mooie manier om elkaar te leren kennen." },
      { emoji: "🏃", title: "Buurtspelen", text: "Een zeskamp met teams per straatdeel: zaklopen, touwtrekken, waterestafette en een prijs voor de winnaars." },
      { emoji: "🎬", title: "Openluchtbioscoop", text: "Een beamer, een wit laken en stoelen op straat. Begin met een kinderfilm en daarna een film voor de volwassenen." },
    ],
    more: [
      { title: "De vergunning of melding", text: "Wil je de straat afsluiten, een tent neerzetten of harde muziek draaien, dan heb je meestal een melding of vergunning van de gemeente nodig. Kijk op de site van je gemeente onder 'evenement' of 'straatfeest'. Vraag het ruim op tijd aan, want het kan weken duren." },
    ],
    faq: [
      { q: "Hoe krijg je de hele buurt mee?", a: "Begin met een briefje in de bus en een groepsapp. Vraag mensen om mee te helpen met iets kleins, zoals een taart bakken of een spel leiden. Wie meehelpt, komt ook." },
    ],
  },

  "kinderfeestje-locatie-ideeen": {
    party: "kinderfeest",
    hero: P("1759193590377-49774e455d44", "Rood-witte circustent"),
    gallery: [
      P("1622659097509-4d56de14539e", "Kinderen voetballen op een grasveld", "Voetbalfeestje bij de club."),
      P("1454179083322-198bb4daae41", "Koeien op de boerderij", "Kinderboerderij: dieren voeren en knuffelen."),
      P("1633828763399-e29f1cd3f4c1", "Meisje in labjas met veiligheidsbril", "Proefjesfeest in een museum of lab."),
    ],
    facts: [
      { label: "Reserveren", value: "4 tot 6 weken vooraf" },
      { label: "Vervoer", value: "Zitverhogers mee" },
      { label: "Begeleiding", value: "1 per 5 kinderen" },
      { label: "Let op", value: "Minimumleeftijd" },
    ],
    scheduleTitle: "Voorbeeld: feestje in de binnenspeeltuin",
    schedule: [
      { time: "13.45", what: "Verzamelen bij het huis van de jarige of bij de locatie." },
      { time: "14.00", what: "Aankomst, schoenen uit, vrij spelen." },
      { time: "15.00", what: "Pauze aan de feesttafel: limonade, taart of patat." },
      { time: "15.30", what: "Verder spelen, eventueel met een spel dat de locatie begeleidt." },
      { time: "16.30", what: "Ophalen door ouders, uitdeelzakje mee." },
    ],
    examples: [
      { emoji: "🥞", title: "Pannenkoekenhuis met speeltuin", text: "Voor de jongsten (3 tot 6 jaar): eten en spelen op één plek, weinig organisatie." },
      { emoji: "🔦", title: "Lasergamen of escape room", text: "Voor stoere kinderen vanaf 8 jaar. Vaak een arrangement met drinken en een snack erbij." },
      { emoji: "🐴", title: "Manege of kinderboerderij", text: "Pony rijden, dieren voeren en een knutselactiviteit. Perfect voor dierenliefhebbers." },
    ],
    more: [
      { title: "Vragen die je stelt bij het boeken", text: "Wat zit er in het arrangement? Is er een eigen ruimte of tafel? Mag je zelf taart meenemen? Is er begeleiding of moet je zelf spelleider zijn? Wat is de minimum- en maximumgroep? En wat gebeurt er als een kind ziek wordt en afzegt?" },
    ],
    faq: [
      { q: "Moet ik broers en zussen meetellen op locatie?", a: "Dat verschilt per locatie. Vraag het na bij het boeken, en zet duidelijk op de uitnodiging wie er welkom is." },
    ],
    themes: [],
    treats: true,
    wishlist: true,
  },

  "kinderfeestje-thuis-ideeen": {
    party: "kinderfeest",
    hero: P("1614113036347-9f60df80730a", "Vier kinderen spelen met zeepbellen in de tuin"),
    gallery: [
      P("1613950190144-4f2a84c75e8c", "Kind plakt gekleurde snippers op een regenboog", "Knutselen: het rustmoment van het feest."),
      P("1627764940620-90393d0e8c34", "Kinderen houden elkaars handen vast in een kring", "Kringspellen werken bij elke leeftijd."),
      P("1785233765864-b90014ab73b2", "Hand trekt blauwe slijm uit elkaar", "Slijm maken: favoriet vanaf 6 jaar."),
      P("1790699592675-5390f1a66127", "Kleurige ballonnenboog op het gras", "Een ballonnenboog in de tuin als feesthoek."),
    ],
    facts: [
      { label: "Kinderen", value: "6 tot 10 is ideaal" },
      { label: "Hoe lang", value: "2 tot 2,5 uur" },
      { label: "Hulp", value: "2 volwassenen" },
      { label: "Ruimte", value: "Eén kamer leeg" },
    ],
    scheduleTitle: "Voorbeeldmiddag thuis van 2 uur",
    schedule: [
      { time: "14.00", what: "Ontvangst met een kleurplaat of naamkaartje maken." },
      { time: "14.15", what: "Cadeautjes openen en taart." },
      { time: "14.35", what: "Drie korte spelletjes: stoelendans, stopdans en de ballonnenrace." },
      { time: "15.15", what: "Knutselen: kroon versieren, slijm maken of cupcakes versieren." },
      { time: "15.45", what: "Schatzoeken in huis of tuin, met de uitdeelzakjes als schat." },
      { time: "16.00", what: "Ophalen." },
    ],
    examples: [
      { emoji: "🎨", title: "Knutselfeest", text: "Een lange tafel met papier, stiften, stickers en klei. Elk kind maakt iets om mee naar huis te nemen." },
      { emoji: "🍪", title: "Bakfeestje", text: "Koekjes of cupcakes versieren met glazuur en sprinkels. Zet alles op een tafel met een plastic kleed eronder.", href: "/kinderfeest-thema/bakfeestje" },
      { emoji: "🪩", title: "Discofeestje in de woonkamer", text: "Lichtjes uit, discolamp aan, stopdans en een dansbattle. Werkt zelfs in een klein huis.", href: "/kinderfeest-thema/disco-kinderfeestje" },
    ],
    more: [
      { title: "Ideeën voor een klein huis", text: "Kies spelletjes die weinig ruimte nodig hebben, zoals Simon zegt, wie ben ik of een schattenjacht door het hele huis. Verdeel de groep in tweeën: de ene helft knutselt, de andere doet een spel, en dan wisselen." },
    ],
    faq: [
      { q: "Wat doe je op een kinderfeestje thuis zonder tuin?", a: "Binnen werken stoelendans, stopdans, een speurtocht met briefjes, knutselen, cupcakes versieren en een kleine disco erg goed. Houd de groep klein en plan een rustmoment." },
    ],
    themes: ["bakfeestje", "disco-kinderfeestje", "wetenschap-feestje", "tovenaars-feestje"],
    games: ["stoelendans", "stopdans", "schatzoeken", "ballonnen-race"],
    treats: true,
    wishlist: true,
  },

  "vrijgezellenfeest-ideeen": {
    party: "vrijgezellenfeest",
    hero: P("1524594152303-9fd13543fe6e", "Groep danst in een spiegelzaal"),
    gallery: [
      P("1760736534441-4d14bf11103e", "Drie mensen in dezelfde trainingspakken", "Bijpassende outfits voor de hele groep."),
      P("1485579149621-3123dd979885", "Vintage microfoon", "Karaoke of een eigen nummer opnemen in een studio."),
      P("1737625775633-51de3f0c10cc", "Witte loungebank op het strand", "Strandclub: rustig beginnen, feestelijk eindigen."),
    ],
    facts: [
      { label: "Activiteiten", value: "1 tot 2 per dag" },
      { label: "Boeken", value: "6 tot 8 weken vooraf" },
      { label: "Groep", value: "6 tot 15" },
      { label: "Tip", value: "Iets persoonlijks erbij" },
    ],
    scheduleTitle: "Voorbeeld: weekend met de vriendinnen of vrienden",
    schedule: [
      { time: "Vrijdag", what: "Aankomst in een vakantiehuis, samen koken en een quiz over het stel." },
      { time: "Zaterdag ochtend", what: "Uitslapen en brunch." },
      { time: "Zaterdag middag", what: "Activiteit: workshop, suppen of een escape room." },
      { time: "Zaterdag avond", what: "Diner en daarna dansen of karaoke." },
      { time: "Zondag", what: "Rustig ontbijt en samen terugkijken op de foto's." },
    ],
    examples: [
      { emoji: "💃", title: "Dansworkshop", text: "Een choreografie leren die je op de bruiloft kunt laten zien. Gegarandeerd lachen." },
      { emoji: "🎙️", title: "Opnamestudio", text: "Samen een nummer opnemen met een eigen tekst over het stel. Het resultaat is een mooi cadeau." },
      { emoji: "🚤", title: "Rondvaart met borrel", text: "Een sloep met hapjes en drankjes, rustig door de grachten of over een meer." },
    ],
    faq: [
      { q: "Hoeveel kost een vrijgezellenfeest per persoon?", a: "Dat hangt af van de activiteiten en of je overnacht. Spreek vooraf een bedrag af en houd daar rekening mee bij het kiezen. Laat de vrijgezel meestal niet meebetalen." },
    ],
  },

  "30-jaar-feest-organiseren": {
    hero: P("1784174135236-a745082ca52a", "Discobal en glitter op een feest"),
    gallery: [
      P("1776530899794-aaaa3b9dd1a1", "Champagne wordt in glazen geschonken", "Op naar de dertig: proosten!"),
      P("1790015527670-375a105c6cea", "Feestgangers in kleurrijke jaren-80-outfits", "Thema: het jaar waarin je geboren bent."),
      P("1699730185428-d11054059c7f", "Vrienden vieren feest met confetti en ballonnen", "Confetti, ballonnen en goede vrienden."),
    ],
    facts: [
      { label: "Uitnodigen", value: "4 weken vooraf" },
      { label: "Thema", value: "Geboortejaar of 'dirty thirty'" },
      { label: "Vorm", value: "Feest, diner of weekend" },
      { label: "Gasten", value: "20 tot 60" },
    ],
    scheduleTitle: "Voorbeeldavond: 30 jaar feest in een café",
    schedule: [
      { time: "20.00", what: "Ontvangst met bubbels en een fotowand met '30'." },
      { time: "20.45", what: "Hapjesrondes van het café." },
      { time: "21.30", what: "Quiz: hoe goed ken jij de jarige?" },
      { time: "22.00", what: "Taart en een korte speech van een vriend." },
      { time: "22.30", what: "Dj of eigen playlist met hits uit de jeugd van de jarige." },
    ],
    invite:
      "Dirty thirty! 🪩\n\nIk word 30 en dat gaan we vieren.\nZaterdag 6 maart, vanaf 20.00 uur\nCafé De Zaak, Marktplein 4, Groningen\n\nThema: alles wat glimt.\nLaat je voor 25 februari weten of je komt?\n\nXx Iris",
    examples: [
      { emoji: "📼", title: "Back to the 90's", text: "Muziek, snoep en outfits uit de jaren 90. Draai de hits van de kindertijd en zet een Game Boy of oude spelcomputer neer." },
      { emoji: "🍸", title: "Cocktailavond", text: "Een cocktailworkshop aan huis of een barman voor een avond. Met een kaart vol drankjes met namen van de jarige." },
      { emoji: "✈️", title: "Weekendje weg met vrienden", text: "Een stedentrip of vakantiehuis met je beste vrienden in plaats van een groot feest." },
    ],
    faq: [
      { q: "Wat is dirty thirty?", a: "Een grappige naam voor een 30e verjaardag. Vaak hoort er een feestelijk, wat ondeugend thema bij, met glitters, neon en een uitgebreide avond." },
    ],
    gifts: ["cadeau-30-jaar"],
    games: ["fotoquiz-jarige", "karaoke", "photobooth"],
    wishlist: true,
  },

  "40-jaar-feest-organiseren": {
    hero: P("1580657274234-7339717f4541", "Champagne wordt in glazen geschonken"),
    gallery: [
      P("1771420701626-3be8b383d22f", "Gouden lichtjes", "Goud en zwart: chique en feestelijk."),
      P("1586718520704-f7f9db04b8c0", "Gedekte tafel met kristallen glazen", "Een diner met vrienden aan een mooie tafel."),
      P("1764172321810-477e87ee95b7", "Jaren-20-outfits met veren en parels", "Dresscode Gatsby: altijd een succes."),
    ],
    facts: [
      { label: "Uitnodigen", value: "4 tot 6 weken vooraf" },
      { label: "Kleuren", value: "Zwart en goud" },
      { label: "Vorm", value: "Feest, diner of verrassing" },
      { label: "Kinderen", value: "Wel of niet: zet het erop" },
    ],
    scheduleTitle: "Voorbeeld: verrassingsfeest voor een 40-jarige",
    schedule: [
      { time: "19.30", what: "Gasten zijn er, auto's om de hoek geparkeerd, lichten uit." },
      { time: "20.00", what: "De jarige komt binnen: SURPRISE!" },
      { time: "20.15", what: "Toost en een korte speech van de partner." },
      { time: "21.00", what: "Hapjes en een fotoquiz met foto's van vroeger." },
      { time: "22.00", what: "Taart en dansen op muziek uit de jaren 90 en 2000." },
    ],
    invite:
      "Psst, het is een verrassing! 🤫\n\nSander wordt 40 en wij verrassen hem met een feest.\nZaterdag 21 november, wees er om 19.30 uur\nBij ons thuis: Iepenlaan 6, Hilversum\nParkeer om de hoek, zodat hij niets doorheeft!\n\nLaat je voor 10 november weten of je komt?\nGroet, Anne",
    examples: [
      { emoji: "🖤", title: "Zwart-goud feest", text: "Gouden ballonnen met 40, zwarte servetten, kaarsen en bubbels. Ziet er chique uit, kost weinig." },
      { emoji: "🍽️", title: "Diner met dertig vrienden", text: "Een restaurant afhuren of een kok aan huis. Met tussen de gangen door een speech of quiz." },
      { emoji: "🎸", title: "Feest met een live band", text: "Een coverband die de hits uit de jeugd van de jarige speelt. Garantie voor een volle dansvloer." },
    ],
    faq: [
      { q: "Hoe organiseer je een verrassingsfeest?", a: "Betrek de partner of een goede vriend, maak een aparte groepsapp zonder de jarige en verzin een goed smoesje om de jarige op tijd op de plek te krijgen. Vraag gasten om hun auto om de hoek te parkeren." },
    ],
    gifts: ["cadeau-40-jaar"],
    games: ["fotoquiz-jarige", "pubquiz", "karaoke"],
    wishlist: true,
  },
};
