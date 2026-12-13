"use client";

import { useEffect } from "react";

import { useCatalog } from "@/lib/storefront/CatalogProvider";

import { useCart } from "./useCart";

/**
 * Re-checks a saved cart against the live catalog, so prices and stock caps
 * follow the ERP. With an empty cart nothing is fetched. Renders nothing.
 */
export function CartSync() {
  const { products, load } = useCatalog();
  const { items, ready, syncProducts } = useCart();
  const hasItems = ready && items.length > 0;

  useEffect(() => {
    if (hasItems) load();
  }, [hasItems, load]);

  useEffect(() => {
    if (hasItems && products.length) syncProducts(products);
  }, [hasItems, products, syncProducts]);

  return null;
}
