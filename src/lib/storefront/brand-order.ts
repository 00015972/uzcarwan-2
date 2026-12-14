/**
 * Brands in one fixed order, each once. Every filter is a link, so without
 * this the same brands picked in another order would be another address, and
 * a crawler following the links would never run out of them.
 */
export function brandOrder(brands: string[]): string[] {
  return [...new Set(brands.map((b) => b.trim()).filter(Boolean))].sort();
}
