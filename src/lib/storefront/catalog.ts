import { departmentById, DEPARTMENTS, placement, type Department, type DepartmentId, type ProductType } from "../materials/departments.ts";
import { groupFamilies, type Family } from "../materials/families.ts";
import { isOutOfStock, productOptions } from "../materials/options.ts";

import { searchProducts } from "./search.ts";
import type { Product } from "./types";

type Counted<T> = T & { count: number };

/** A department as the menus list it, without its match patterns, so it can go to client components. */
export interface DepartmentSummary {
  id: DepartmentId;
  title: string;
  examples: string;
  count: number;
}

/** The departments that have anything in them, in the shop's order. */
export function departmentsInCatalog(products: Product[]): DepartmentSummary[] {
  const counts = new Map<DepartmentId, number>();
  for (const p of products) counts.set(placement(p).department, (counts.get(placement(p).department) ?? 0) + 1);
  return DEPARTMENTS.map(({ id, title, examples }) => ({ id, title, examples, count: counts.get(id) ?? 0 })).filter((d) => d.count > 0);
}

export function productsIn(products: Product[], department: DepartmentId): Product[] {
  return products.filter((p) => placement(p).department === department);
}

/** The type tabs of one department, less the ones nothing is in. */
export function typesIn(products: Product[], department: Department): Counted<Pick<ProductType, "id" | "label">>[] {
  return department.types
    .map(({ id, label }) => ({ id, label, count: products.filter((p) => placement(p).type === id).length }))
    .filter((t) => t.count > 0);
}

/** Brands with at least two products in the list, biggest first. */
export function brandsIn(products: Product[]): { brand: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const { brand } = placement(p);
    if (brand) counts.set(brand, (counts.get(brand) ?? 0) + 1);
  }
  return [...counts].map(([brand, count]) => ({ brand, count })).filter((b) => b.count > 1).sort((a, b) => b.count - a.count);
}

/** The so'm price a product starts at. */
export function priceFrom(p: Product): number {
  const options = productOptions(p);
  const available = options.filter((o) => o.inStock);
  const list = available.length ? available : options;
  return list.length ? Math.min(...list.map((o) => o.price)) : Infinity;
}

/**
 * Goods of the same department and type (then the same department), nearest in
 * price first. The product's own other sizes are left out: its page lists them.
 */
export function similarProducts(p: Product, all: Product[], limit = 6): Product[] {
  const own = placement(p);
  const shelf = productsIn(all, own.department);
  const family = new Set(familyOf(p, shelf)?.members.map((m) => m.product.id));
  const base = priceFrom(p);
  // One product per family, so ten lengths of one screw don't fill the list.
  return groupFamilies(shelf.filter((x) => x.id !== p.id && !family.has(x.id)))
    .map((f) => f.members.map((m) => m.product).sort((a, b) => Math.abs(priceFrom(a) - base) - Math.abs(priceFrom(b) - base))[0])
    .sort(
      (a, b) =>
        Number(isOutOfStock(a)) - Number(isOutOfStock(b)) ||
        Number(placement(b).type === own.type) - Number(placement(a).type === own.type) ||
        Math.abs(priceFrom(a) - base) - Math.abs(priceFrom(b) - base),
    )
    .slice(0, limit);
}

/** The family `p` belongs to among `products`, null when it has only `p`. */
export function familyOf(p: Product, products: Product[]): Family | null {
  const family = groupFamilies(productsIn(products, placement(p).department)).find((f) => f.members.some((m) => m.product.id === p.id));
  return family && family.members.length > 1 ? family : null;
}

export type SortKey = "default" | "price-asc" | "price-desc" | "name";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "default", label: "Tavsiya etilgan" },
  { key: "price-asc", label: "Avval arzoni" },
  { key: "price-desc", label: "Avval qimmati" },
  { key: "name", label: "Nomi bo‘yicha" },
];

export interface CatalogFilters {
  department: DepartmentId | null;
  /** A `ProductType` id of that department. */
  type: string | null;
  brands: string[];
  query: string;
  inStockOnly: boolean;
  sort: SortKey;
}

/** Everything the filters let through, before grouping; a search keeps its closest-first order. */
export function filterProducts(products: Product[], f: CatalogFilters): Product[] {
  let list = f.query.trim() ? searchProducts(products, f.query) : products;
  if (f.department) list = productsIn(list, f.department);
  if (f.type) list = list.filter((p) => placement(p).type === f.type);
  if (f.brands.length) list = list.filter((p) => f.brands.includes(placement(p).brand ?? ""));
  if (f.inStockOnly) list = list.filter((p) => !isOutOfStock(p));
  return list;
}

/**
 * The catalog rows. By default the goods with the most sizes lead, department
 * by department; a search keeps the closest match first. Rows that are sold
 * out in every size sink to the end.
 */
export function listFamilies(products: Product[], f: Pick<CatalogFilters, "query" | "sort">): Family[] {
  const families = groupFamilies(products);
  const from = new Map(families.map((x) => [x, Math.min(...x.members.map((m) => priceFrom(m.product)))]));
  const order = new Map(DEPARTMENTS.map((d, i) => [d.id, i]));
  const shelf = (x: Family) => order.get(placement(x.members[0].product).department)!;

  if (f.sort === "price-asc") families.sort((a, b) => from.get(a)! - from.get(b)!);
  else if (f.sort === "price-desc") families.sort((a, b) => from.get(b)! - from.get(a)!);
  else if (f.sort === "name") families.sort((a, b) => a.title.localeCompare(b.title, "ru", { numeric: true }));
  else if (!f.query.trim()) families.sort((a, b) => shelf(a) - shelf(b) || b.members.length - a.members.length);

  const soldOut = new Map(families.map((x) => [x, x.members.every((m) => isOutOfStock(m.product))]));
  return families.sort((a, b) => Number(soldOut.get(a)) - Number(soldOut.get(b)));
}

export { departmentById };
