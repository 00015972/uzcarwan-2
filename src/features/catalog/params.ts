import { departmentById } from "@/lib/materials/departments";
import { brandOrder } from "@/lib/storefront/brand-order";
import { SORT_OPTIONS, type CatalogFilters, type SortKey } from "@/lib/storefront/catalog";

export type SearchParams = Record<string, string | string[] | undefined>;

/** Rows on the first page, and how many "Yana ko‘rsatish" adds. */
export const PAGE_ROWS = 24;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Reads the catalog filters from the URL; anything malformed is ignored. */
export function parseFilters(params: SearchParams): CatalogFilters {
  const department = departmentById(first(params.d));
  const type = first(params.t);
  const sort = first(params.sort) as SortKey;
  return {
    department: department?.id ?? null,
    type: department?.types.some((t) => t.id === type) ? type : null,
    brands: brandOrder(first(params.b).split(",")),
    query: first(params.q).trim(),
    inStockOnly: first(params.stock) === "1",
    sort: SORT_OPTIONS.some((o) => o.key === sort) ? sort : "default",
  };
}

/**
 * Whether the address lists its brands in another order than our links do.
 * Crawlers hold thousands of these; the page sends them to the one address.
 */
export function brandsOutOfOrder(params: SearchParams): boolean {
  const raw = first(params.b);
  return raw !== brandOrder(raw.split(",")).join(",");
}

/** How many rows to show: whole pages only. */
export function parseRows(params: SearchParams): number {
  const n = Number(first(params.n));
  return Number.isFinite(n) && n > PAGE_ROWS ? Math.min(Math.ceil(n / PAGE_ROWS) * PAGE_ROWS, 2400) : PAGE_ROWS;
}

/** The catalog URL for `filters` with `patch` applied; `rows` only when past the first page. */
export function catalogHref(filters: CatalogFilters, patch: Partial<CatalogFilters> = {}, rows = PAGE_ROWS): string {
  const next = { ...filters, ...patch };
  const params = new URLSearchParams();
  if (next.department) params.set("d", next.department);
  if (next.type) params.set("t", next.type);
  if (next.brands.length) params.set("b", brandOrder(next.brands).join(","));
  if (next.query) params.set("q", next.query);
  if (next.inStockOnly) params.set("stock", "1");
  if (next.sort !== "default") params.set("sort", next.sort);
  if (rows > PAGE_ROWS) params.set("n", String(rows));
  const query = params.toString();
  return query ? `/catalog?${query}` : "/catalog";
}
