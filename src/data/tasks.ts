import type { TaskTemplate } from "@/lib/types";

const T = (phase: TaskTemplate["phase"], offsetDays: number, title: string, description?: string, extra: Partial<TaskTemplate> = {}): TaskTemplate => ({ phase, offsetDays, title, description, ...extra });

/** Taken die bij (bijna) elk feest horen. Feesttypes voegen hun eigen taken toe. */
export const GENERIC_TASKS: TaskTemplate[] = [
  // 8 weken
  T("voorbereiding", -56, "Datum en tijd vastleggen"),
  T("voorbereiding", -56, "Gastenlijst opstellen"),
  T("voorbereiding", -56, "Locatie regelen of reserveren"),
  // 4 weken
  T("voorbereiding", -42, "Uitnodigingen versturen (digitaal of per post)", "Vraag om een reactie uiterlijk 2 weken voor het feest."),
  T("inkopen", -28, "Huurartikelen reserveren", "Tenten, meubilair en servies zijn in het hoogseizoen snel volgeboekt.", { ifRenting: true }),
  T("catering", -28, "Menu bepalen en catering regelen"),
  T("decoratie", -28, "Decoratie bestellen"),
  T("voorbereiding", -28, "Muziek regelen: playlist, speaker of DJ"),
  // 2 weken
  T("voorbereiding", -14, "Aantal gasten definitief maken (RSVP nabellen)"),
  T("catering", -14, "Dieetwensen en allergieën inventariseren"),
  T("inkopen", -14, "Decoratie en houdbare artikelen kopen"),
  T("voorbereiding", -14, "Hulp vragen voor opbouw, bar en opruimen"),
  // 1 week
  T("inkopen", -7, "Boodschappenlijst controleren"),
  T("inkopen", -7, "Dranken bestellen of inkopen"),
  T("inkopen", -7, "Laatste benodigdheden regelen"),
  T("voorbereiding", -7, "Draaiboek / tijdschema van de dag maken"),
  T("inkopen", -7, "Ophaal- en levertijden van huurartikelen bevestigen", undefined, { ifRenting: true }),
  T("voorbereiding", -5, "Weersverwachting checken en plan B klaarzetten", undefined, { when: { location: ["buiten", "beide"] } }),
  // dag ervoor
  T("inkopen", -1, "Verse boodschappen halen (brood, salades, ijs)"),
  T("decoratie", -1, "Decoratie ophangen en tafels aankleden"),
  T("opbouw", -1, "Meubilair, tent en verlichting opbouwen", undefined, { when: { location: ["buiten", "beide"] } }),
  T("opbouw", -1, "Ruimte inrichten en meubilair klaarzetten", undefined, { when: { location: ["binnen"] } }),
  T("catering", -1, "Koeling voorbereiden en drank koud zetten"),
  T("opbouw", -1, "Tafels en stoelen klaarzetten"),
  T("opbouw", -1, "Stroompunten en verlengsnoeren testen"),
  // feestdag
  T("opbouw", 0, "Laatste check: toilet, afvalpunten, EHBO-set, verlichting"),
  T("tijdens", 0, "Gasten ontvangen en welkom heten"),
  T("tijdens", 0, "Foto's maken (of iemand vragen dat te doen)"),
  T("tijdens", 0, "Hapjes en drankjes aanvullen"),
  T("tijdens", 0, "Genieten!"),
  // na afloop
  T("nazorg", 1, "Opruimen en afval scheiden"),
  T("nazorg", 1, "Gehuurde artikelen schoonmaken en retourneren", undefined, { ifRenting: true }),
  T("nazorg", 2, "Geleende spullen terugbrengen"),
  T("nazorg", 3, "Gasten en helpers bedanken en foto's delen"),
];
