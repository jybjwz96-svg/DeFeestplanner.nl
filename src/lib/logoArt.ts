/**
 * Het logo van De Feestplanners: een feesthoedje met confetti (gekozen door Joey, 6 dec 2026).
 * Eén bron voor het logo in de kop, het tabblad-icoontje en de app-iconen.
 * Tekening in een vak van 100 x 100; alles valt binnen de veilige cirkel (straal 40) voor Android-app-iconen.
 * Let op: src/app/icon.svg bevat dezelfde tekening (een test controleert dat).
 */
export const LOGO_BG = "#c2643c";

export const LOGO_ART =
  '<g transform="translate(50 53) scale(1.12) translate(-50 -50)"><path d="M50 22L70 74Q50 81 30 74Z" fill="#fff"/><path d="M42.3 42Q50 45 57.7 42L61.5 52Q50 56.5 38.5 52Z" fill="#c99a45"/><path d="M34.6 62Q50 67.5 65.4 62L67.7 68Q50 74 32.3 68Z" fill="#c99a45"/><circle cx="50" cy="20" r="6" fill="#FCE3B6"/></g><rect x="14" y="29" width="8" height="3.8" rx="1.9" fill="#FCE3B6" transform="rotate(-35 18 31)"/><rect x="78" y="33" width="8" height="3.8" rx="1.9" fill="#fff" transform="rotate(30 82 35)"/><circle cx="83" cy="58" r="2.6" fill="#FCE3B6"/><circle cx="17" cy="56" r="2.6" fill="#fff"/>';

/** Rond logo (kop van de site, tabblad). */
export const LOGO_ROUND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${LOGO_BG}"/><g transform="translate(50 50) scale(1.12) translate(-50 -50)">${LOGO_ART}</g></svg>`;

/** Vierkant app-icoon (telefoon maakt zelf de ronde hoeken). */
export const LOGO_SQUARE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${LOGO_BG}"/>${LOGO_ART}</svg>`;
