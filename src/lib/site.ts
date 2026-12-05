/** Volledig webadres van de site (Netlify zet URL op het hoofddomein). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "https://defeestplanners.nl").replace(/\/$/, "");
export const SITE_NAME = "DeFeestplanners.nl";
export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
