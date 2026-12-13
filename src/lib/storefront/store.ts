import "server-only";

import { cache } from "react";

import { departmentsInCatalog, type DepartmentSummary } from "./catalog";
import { StorefrontError, getCatalog, getStoreInfo, media } from "./client";
import type { CatalogResponse, Product } from "./types";

/**
 * Why the storefront has no data. A rejected key needs a person to fix the
 * configuration; a network blip resolves itself.
 */
export type FailureReason = "auth" | "unavailable";

export interface CatalogView {
  products: Product[];
  departments: DepartmentSummary[];
  showImages: boolean;
  showStock: boolean;
  configured: boolean;
  reason?: FailureReason;
  error?: string;
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : "Do‘kon ma’lumotlari yuklanmadi";
}

function classify(error: unknown): FailureReason {
  if (error instanceof StorefrontError && [401, 403, 500].includes(error.status)) return "auth";
  return "unavailable";
}

/**
 * Image URLs arrive absolute (the CDN) or relative to the API host; resolving
 * them here means components only ever see absolute URLs.
 */
function view(raw: CatalogResponse): CatalogView {
  const products = (raw.results ?? []).map((product) => ({
    ...product,
    name: product.name?.replace(/\s+/g, " ").trim() || "Nomsiz mahsulot",
    image: media(product.image),
    images: product.images?.map(media).filter(Boolean),
    variants: (product.variants ?? []).map((v) => ({ ...v, image: media(v.image) || null })),
    units: product.units ?? [],
    attributes: product.attributes ?? {},
  }));
  return {
    products,
    departments: departmentsInCatalog(products),
    showImages: raw.show_images !== false,
    showStock: raw.show_stock !== false,
    configured: true,
  };
}

/** The organization behind the shop, for the footer; empty when the API can't say. */
export const getOrganization = cache(async (): Promise<string> => {
  try {
    const info = await getStoreInfo();
    // ERP names carry a list number: "2-UZCARWAN".
    return (info.organization || info.store || "").replace(/^\d+-/, "").trim();
  } catch {
    return "";
  }
});

/**
 * The catalog and its departments. The API has no per-product endpoint, so
 * every page that needs a product reads this list. A failed call must not
 * blank the site; the page says why instead.
 */
export const getCatalogView = cache(async (customerCode?: string): Promise<CatalogView> => {
  try {
    return view(await getCatalog(customerCode));
  } catch (error) {
    return { products: [], departments: [], showImages: true, showStock: true, configured: false, reason: classify(error), error: describe(error) };
  }
});

export const findProduct = cache(async (id: number, customerCode?: string) => {
  const { products } = await getCatalogView(customerCode);
  return products.find((product) => product.id === id) ?? null;
});
