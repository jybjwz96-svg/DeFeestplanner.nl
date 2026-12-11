/** Volledig webadres van de site. Hoofdadres is met www (keuze Joey, 6 dec). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.defeestplanners.nl").replace(/\/$/, "");
export const SITE_NAME = "De Feestplanners";
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
/** Openbaar contactadres (wordt doorgestuurd). Nooit een persoonlijk adres op de site zetten. */
export const CONTACT_EMAIL = "info@defeestplanners.nl";
/** Sociale media. Leeg = nog niet bekend: de contactpagina toont dan "Coming soon". Vul alleen de gebruikersnaam in (zonder @). */
export const SOCIAL = {
  instagram: "defeestplanners.nl",
  tiktok: "defeestplanners.nl",
};
/**
 * Pinterest-claimcode (de "content"-waarde uit de meta-tag die Pinterest geeft bij "Website claimen").
 * Leeg = nog niet geclaimd. Kan ook via de Netlify-variabele NEXT_PUBLIC_PINTEREST_VERIFY.
 */
export const PINTEREST_VERIFY = (process.env.NEXT_PUBLIC_PINTEREST_VERIFY || "").trim();
