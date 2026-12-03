/** Soorten teksten voor de teksthulp (zonder serverafhankelijkheden, dus ook bruikbaar in de browser). */

export type TextKind = "sinterklaasgedicht" | "kaartversje" | "speech" | "bedankje";
export type TextTone = "grappig" | "lief" | "netjes";

export interface TextRequest {
  kind: TextKind;
  /** Voor wie: "Lisa", "mijn collega Mark", "opa". */
  forWhom: string;
  /** Waar gaat het over: hobby's, gebeurtenis, anekdote. */
  details: string;
  tone: TextTone;
  /** Bij Sinterklaas: wat is het cadeau of de surprise (optioneel). */
  gift?: string;
}

export interface TextResult {
  mode: "ai" | "sjabloon";
  text: string;
  notice?: string;
}

export const TEXT_KINDS: { id: TextKind; label: string; hint: string; emoji: string }[] = [
  { id: "sinterklaasgedicht", label: "Sinterklaasgedicht", hint: "Rijmend gedicht bij een cadeau of surprise", emoji: "🎁" },
  { id: "kaartversje", label: "Versje op een kaart", hint: "Een paar regels voor een verjaardag of felicitatie", emoji: "💌" },
  { id: "speech", label: "Korte speech", hint: "Voor een verjaardag, bruiloft, jubileum of afscheid", emoji: "🎤" },
  { id: "bedankje", label: "Bedankje", hint: "Bedanken voor een cadeau, hulp of een fijn feest", emoji: "🙏" },
];

