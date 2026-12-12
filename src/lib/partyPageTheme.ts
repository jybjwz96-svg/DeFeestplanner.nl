/** Kleurstijlen voor de feestpagina. Simpel: één tik en de hele pagina krijgt een andere sfeer. */
export interface PageTheme {
  id: string;
  name: string;
  /** Achtergrond van de kop (verloop) */
  from: string;
  to: string;
  /** Accentkleur voor knoppen en details */
  accent: string;
  /** Kleur voor tekst op wit (leesbaar contrast). */
  text: string;
  /** Lichte kleur voor vlakjes */
  soft: string;
  /** Tekstkleur op de kop */
  ink: string;
}

export const PAGE_THEMES: PageTheme[] = [
  { id: "feest", name: "Feestelijk", from: "#F6E1D4", to: "#E3EADB", accent: "#B85A33", text: "#B85A33", soft: "#FBEFE7", ink: "#2B2420" },
  { id: "roze", name: "Roze", from: "#FDE2EA", to: "#F9D3E6", accent: "#C2416B", text: "#C2416B", soft: "#FDF0F4", ink: "#3A1F2A" },
  { id: "blauw", name: "Blauw", from: "#DCEBFB", to: "#E3F4F1", accent: "#2F6DB5", text: "#2F6DB5", soft: "#EEF5FD", ink: "#1C2A3D" },
  { id: "groen", name: "Groen", from: "#E3EADB", to: "#D4E9DE", accent: "#4F7A4A", text: "#4F7A4A", soft: "#F0F5EC", ink: "#1F2B1E" },
  { id: "goud", name: "Goud", from: "#F8ECD0", to: "#F1DDB0", accent: "#A9792A", text: "#8A6220", soft: "#FBF5E6", ink: "#33270F" },
  { id: "nacht", name: "Avond", from: "#22264A", to: "#46305F", accent: "#E9B949", text: "#5B3F8C", soft: "#F6F1E3", ink: "#FFFFFF" },
];

export const PAGE_EMOJIS = ["🎉", "🥳", "🎂", "🎈", "🍾", "🥂", "🎁", "🪩", "🌸", "☀️", "🎄", "💍", "👶", "🍕", "🎸", "⚽"] as const;

export function pageTheme(id: string | undefined): PageTheme {
  return PAGE_THEMES.find((t) => t.id === id) ?? PAGE_THEMES[0];
}
