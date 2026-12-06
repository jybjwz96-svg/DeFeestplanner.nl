/**
 * Link naar recepten bij Allerhande (AH), als zoekopdracht. Een zoeklink blijft altijd werken,
 * ook als een los recept verdwijnt. Gecontroleerd op 6 dec 2026: ?query=bitterballen geeft bitterbalrecepten.
 */
export function recipeUrl(term: string): string {
  return `https://www.ah.nl/allerhande/recepten-zoeken?query=${encodeURIComponent(term.trim().toLowerCase())}`;
}
