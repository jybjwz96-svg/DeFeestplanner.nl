/**
 * Uitgebreide gidsen (12 dec 2026): extra inhoud bovenop src/data/guides.ts.
 * Per gids: sfeerfoto's, "in het kort", een voorbeeldprogramma, een planning, een voorbeeldtekst
 * voor de uitnodiging, voorbeeldfeestjes en extra uitleg. Hapjes, drankjes, spelletjes,
 * cadeaus, checklist en muziek komen automatisch uit de bestaande data van het bijbehorende feest.
 *
 * Foto's: alleen Unsplash (gratis licentie), geen merk- of Disney-beelden. Geen prijzen.
 */
import type { Guide } from "./guides";
import { PARTY_TYPES } from "./partyTypes";
import { GUIDE_MORE_2 } from "./guideMore2";

export interface GuidePhoto {
  /** Unsplash-id met "photo-" ervoor. */
  id: string;
  alt: string;
  caption?: string;
}

export interface GuideMore {
  /** Feest (slug uit partyTypes) waar hapjes, spelletjes, checklist en muziek vandaan komen. */
  party?: string;
  hero?: GuidePhoto;
  /** Sfeerfoto's met een kort bijschrift. */
  gallery?: GuidePhoto[];
  /** "In het kort": vier snelle feiten. */
  facts?: { label: string; value: string }[];
  /** Voorbeeldprogramma van de dag of avond. */
  schedule?: { time: string; what: string }[];
  scheduleTitle?: string;
  /** Wat doe je wanneer (weken van tevoren). */
  timeline?: { when: string; todo: string[] }[];
  /** Voorbeeldtekst voor de uitnodiging. */
  invite?: string;
  /** Voorbeeldfeestjes ter inspiratie. */
  examples?: { title: string; emoji: string; text: string; href?: string }[];
  /** Extra uitleg (komt na de bestaande "extra"-kopjes). */
  more?: { title: string; text: string }[];
  /** Extra vragen (komen na de bestaande). */
  faq?: { q: string; a: string }[];
  /** Kinderfeest-thema's (slugs uit shopGuides THEME_GUIDES) om te tonen. */
  themes?: string[];
  /** Cadeaugidsen (slugs); standaard die van het feest. */
  gifts?: string[];
  /** Spelletjes (ids uit games.ts); standaard die van het feest. */
  games?: string[];
  /** Hapjes (ids uit snacks.ts); standaard die van het feest. */
  snacks?: string[];
  /** Laat traktaties zien (kinderfeest). */
  treats?: boolean;
  /** Toon de wenslijst-knop. */
  wishlist?: boolean;
}

const P = (id: string, alt: string, caption?: string): GuidePhoto => ({ id: id.startsWith("photo-") ? id : `photo-${id}`, alt, caption });

export const GUIDE_MORE: Record<string, GuideMore> = {
  "kinderfeestje-organiseren": {
    party: "kinderfeest",
    hero: P("1627764927037-a4c3b80b6bb7", "Kinderen met een feesthoedje spelen met ballonnen in het gras"),
    gallery: [
      P("1516668557604-c8e814fdb184", "Peuter blaast de kaarsjes op de taart uit", "Het taartmoment: dé foto van de middag."),
      P("1614113036347-9f60df80730a", "Vier kinderen spelen met zeepbellen in de tuin", "Bellen blazen: simpel, goedkoop en altijd raak."),
      P("1486427944299-d1955d23e34d", "Cupcakes met glazuur en sprinkles", "Cupcakes zijn makkelijker dan een grote taart."),
      P("1657804864154-7a95a5fc1d17", "Stapel ingepakte cadeautjes", "Cadeautjes openen? Doe het samen in de kring."),
    ],
    facts: [
      { label: "Leeftijd", value: "3 tot 12 jaar" },
      { label: "Hoe lang", value: "1,5 tot 3 uur" },
      { label: "Aantal kinderen", value: "Leeftijd + 1" },
      { label: "Begin met plannen", value: "3 tot 4 weken vooraf" },
    ],
    scheduleTitle: "Voorbeeldprogramma: een middag van 2,5 uur",
    schedule: [
      { time: "14.00", what: "Ontvangst: cadeautjes in een mand, iedereen krijgt een naamstickers of feesthoedje. Laat de kinderen vrij spelen tot iedereen er is." },
      { time: "14.15", what: "Cadeautjes openen in de kring. Zo ziet elk kind dat zijn cadeau aankomt." },
      { time: "14.30", what: "Eerste drukke spel, zoals stoelendans of de ballonnenrace." },
      { time: "15.00", what: "Taart en limonade aan tafel. Kaarsjes aan, zingen en foto's maken." },
      { time: "15.20", what: "Rustig moment: knutselen, een kroon versieren of een verhaal voorlezen." },
      { time: "15.45", what: "Speurtocht of schatzoeken als afsluiter, met de uitdeelcadeautjes als schat." },
      { time: "16.15", what: "Iets hartigs, zoals mini-pizza's of knakworstjes, terwijl ouders binnendruppelen." },
      { time: "16.30", what: "Ophalen. Elk kind krijgt zijn uitdeelzakje mee." },
    ],
    timeline: [
      { when: "4 weken vooraf", todo: ["Datum en tijd prikken", "Thema kiezen met de jarige", "Locatie reserveren als je niet thuis viert"] },
      { when: "3 weken vooraf", todo: ["Uitnodigingen versturen", "Vragen naar allergieën", "Wenslijst delen met de ouders"] },
      { when: "1 week vooraf", todo: ["Versiering en uitdeelcadeautjes bestellen", "Spelletjes kiezen en spullen verzamelen", "Taart bestellen of een bakmiddag plannen"] },
      { when: "De dag ervoor", todo: ["Boodschappen doen", "Uitdeelzakjes vullen", "Ballonnen opblazen en de kamer alvast versieren"] },
      { when: "Op de dag", todo: ["Limonade koud zetten", "Speelruimte vrijmaken", "Telefoon klaar voor foto's en genieten!"] },
    ],
    invite:
      "Hoera, Sem wordt 6 jaar! 🦖\nKom je dit vieren op zijn dino-feestje?\n\nZaterdag 14 maart, van 14.00 tot 16.30 uur\nBij ons thuis: Dorpsstraat 12, Utrecht\n\nKom gerust verkleed als dino of ontdekkingsreiziger.\nLaat je het voor 7 maart weten? En vergeet niet te zeggen of je ergens allergisch voor bent.\n\nGroetjes van Sem (en papa en mama)",
    examples: [
      { emoji: "🦖", title: "Dino-feestje thuis (4 tot 7 jaar)", text: "Groene ballonnen, dino-eieren zoeken in de zandbak, fossielen uitgraven in een bak met zand en een dinotaart. Elk kind gaat naar huis met een eigen dinootje.", href: "/kinderfeest-thema/dino-feestje" },
      { emoji: "🏴‍☠️", title: "Piratenfeest met schatkaart (6 tot 9 jaar)", text: "Ooglapjes bij de deur, een zelfgetekende schatkaart door de tuin of het park, en als schat een kist vol chocolademunten en uitdeelcadeautjes.", href: "/kinderfeest-thema/piratenfeestje" },
      { emoji: "🧪", title: "Proefjesfeest (7 tot 10 jaar)", text: "Labjassen van oude witte overhemden, een vulkaan van zuiveringszout en azijn, slijm maken en een kleurrijk proefje met melk en kleurstof.", href: "/kinderfeest-thema/wetenschap-feestje" },
      { emoji: "🍿", title: "Film- en pyjamafeest (9 tot 12 jaar)", text: "Kussens en dekens op de grond, zelf popcorn maken, een kaartje met 'filmticket' als uitnodiging en een stemronde welke film het wordt.", href: "/kinderfeest-thema" },
    ],
    more: [
      { title: "Het juiste thema kiezen", text: "Laat de jarige meekiezen uit twee of drie opties, zo voorkom je dat je met een lastig thema opgezadeld wordt. Kies een thema dat je makkelijk in eten, spelletjes en versiering kunt terugzien. Een dino-, piraten- of eenhoornfeest lukt prima met spullen die je al hebt plus een paar ballonnen en servetjes in de juiste kleur. Merkthema's zoals Frozen of Minecraft zijn populair: die versiering vind je kant-en-klaar in webwinkels." },
      { title: "Uitdeelcadeautjes en bedankjes", text: "Een klein zakje met iets om mee te spelen werkt beter dan veel snoep. Denk aan bellenblaas, een stuiterbal, stickers, een klein speelgoeddiertje dat bij het thema past of een zelfgemaakt koekje met naam. Zet de naam op elk zakje, dan raakt niets kwijt. Steeds meer ouders kiezen voor één klein, duurzaam cadeautje in plaats van een volle zak." },
      { title: "Rust houden met een grote groep", text: "Maak duidelijke afspraken: waar mag gespeeld worden en welke kamers zijn dicht. Wissel drukke en rustige onderdelen af, en houd een 'rustig hoekje' met boekjes of kleurplaten achter de hand. Merk je dat het te wild wordt, start dan een spel met een duidelijke spelleider, zoals Simon zegt. Vraag een andere ouder of opa en oma om te helpen; met twee volwassenen gaat alles veel soepeler." },
      { title: "Foto's en herinneringen", text: "Wijs iemand aan die foto's maakt, zodat jij zelf op de foto komt. Een fotohoek met een groot lijstje of een paar verkleedspullen zorgt voor grappige plaatjes. Deel de mooiste foto's na afloop met de ouders, of zet ze op een gezamenlijke fotomuur." },
    ],
    faq: [
      { q: "Wat kost een kinderfeestje?", a: "Dat verschilt enorm. Thuis met eigen spelletjes en zelfgebakken taart is het goedkoopst. Een locatie met arrangement kost meer, maar dan zit eten en vermaak er vaak bij. Met de budgetteller in de planner houd je zelf bij wat je uitgeeft." },
      { q: "Wat doe je op een kinderfeestje als het regent?", a: "Kies spelletjes die binnen kunnen, zoals stoelendans, Simon zegt, een binnen-speurtocht met aanwijzingen in kasten, knutselen of een kleine disco met lichtjes. Of verplaats het feest naar een binnenspeeltuin." },
      { q: "Wanneer verstuur je de uitnodigingen voor een kinderfeestje?", a: "Twee tot drie weken van tevoren is ideaal. Uitnodigingen via school of de opvang? Vraag eerst of dat mag; veel scholen willen niet dat er in de klas wordt uitgedeeld als niet iedereen is uitgenodigd." },
    ],
    themes: ["dino-feestje", "eenhoorn-feestje", "piratenfeestje", "prinsessenfeestje", "superheldenfeestje", "minecraft-feestje", "voetbal-kinderfeestje", "zeemeermin-feestje"],
    treats: true,
    wishlist: true,
  },
  ...GUIDE_MORE_2,
};

/** Feest (partyTypes-slug) dat bij een gids hoort: expliciet, of af te leiden uit de knop. */
export function guideParty(g: Guide): string | null {
  const more = GUIDE_MORE[g.slug];
  if (more?.party) return more.party;
  const m = g.cta.href.match(/^\/feesten\/([a-z0-9-]+)/);
  return m ? m[1] : null;
}

/** Hoofdfoto van een gids: eigen foto, anders die van het feest. */
export function guideHero(g: Guide, w = 1600): { src: string; alt: string } | null {
  const more = GUIDE_MORE[g.slug];
  if (more?.hero) return { src: guidePhotoUrl(more.hero.id, w), alt: more.hero.alt };
  const slug = guideParty(g);
  const party = slug ? PARTY_TYPES.find((p) => p.slug === slug) : null;
  return party?.imageUrl ? { src: party.imageUrl.replace(/w=\d+/, `w=${w}`), alt: party.name } : null;
}

export const guidePhotoUrl = (id: string, w: number, h?: number) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=${h ? 55 : 65}`;

/** Geschatte leestijd in minuten (200 woorden per minuut). */
export function readingMinutes(texts: string[]): number {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}
