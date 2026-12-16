import type { DepartmentSummary } from "../storefront/catalog.ts";
import type { Product } from "../storefront/types";

import { placement, type DepartmentId } from "./departments.ts";
import { groupFamilies } from "./families.ts";
import { isOutOfStock } from "./options.ts";

/**
 * What the home page puts on its product shelves. The API has no sales
 * figures, so there is no "best sellers": the orange shelf shows what was
 * added to the ERP last, and each department shows a few of its own.
 * One card per family (sizes of one product), so a shelf is not three hoses.
 */

const added = (p: Product) => Date.parse(p.created_at ?? "") || 0;

/** One product per family, the first in stock when there is one. */
function onePerFamily(products: Product[]): Product[] {
  return groupFamilies(products).map((f) => (f.members.find((m) => !isOutOfStock(m.product)) ?? f.members[0]).product);
}

/**
 * The newest products, in stock only when at least `min` are; otherwise the
 * newest of everything, so the shelf is never a pair of lonely cards.
 */
export function newArrivals(products: Product[], size = 8, min = 4): Product[] {
  const newest = onePerFamily(products).sort((a, b) => added(b) - added(a));
  const available = newest.filter((p) => !isOutOfStock(p));
  return (available.length >= min ? available : newest).slice(0, size);
}

/**
 * A few products from each department, in-stock first and otherwise in the
 * shop's order, for the biggest departments first. Departments with fewer
 * than `min` families are left out, and products already shown are skipped.
 */
export function departmentShelves(
  products: Product[],
  departments: DepartmentSummary[],
  { size = 4, min = 2, limit = 3, skip = [] as Product[] } = {},
): { department: DepartmentSummary; products: Product[] }[] {
  const shown = new Set(skip.map((p) => p.id));
  const byDepartment = new Map<DepartmentId, Product[]>();
  for (const p of products) {
    if (shown.has(p.id)) continue;
    const id = placement(p).department;
    byDepartment.set(id, [...(byDepartment.get(id) ?? []), p]);
  }
  return [...departments]
    .sort((a, b) => b.count - a.count)
    .map((department) => {
      const families = onePerFamily(byDepartment.get(department.id) ?? []);
      const sorted = families.map((p, i) => ({ p, i })).sort((a, b) => Number(isOutOfStock(a.p)) - Number(isOutOfStock(b.p)) || a.i - b.i);
      return { department, products: sorted.slice(0, size).map(({ p }) => p) };
    })
    .filter((shelf) => shelf.products.length >= min)
    .slice(0, limit);
}
