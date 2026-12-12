/**
 * Niet-geheime hint-cookie "fp_ingelogd=1": zo weet de browser dat iemand is ingelogd
 * zonder de server te vragen (scheelt serververzoeken voor bezoekers zonder account).
 * De echte controle gebeurt altijd op de server met de ondertekende cookie.
 */
export const LOGIN_HINT_COOKIE = "fp_ingelogd";

export function isLoggedInHint(): boolean {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${LOGIN_HINT_COOKIE}=1`);
}
