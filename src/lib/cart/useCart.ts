"use client";

import { useCallback, useSyncExternalStore } from "react";

import type { BuyOption } from "@/lib/materials/options";
import { createPersistentStore } from "@/lib/persistent-store";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import type { Product } from "@/lib/storefront/types";

import { addLine, removeLine, revalidateCart, sanitizeStoredCart, setLineQty, type CartProduct } from "./lines";
import type { CartItem } from "./types";

/**
 * The cart lives in localStorage, outside React, so it survives reloads and
 * reads the same on every page without a provider.
 */
const store = createPersistentStore<CartItem[]>("qm_cart_v1", [], sanitizeStoredCart);

export function useCart() {
  const { products } = useCatalog();
  const { value: items, ready } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  const add = useCallback(
    (product: CartProduct, option: BuyOption, qty: number) =>
      store.set((current) => revalidateCart(addLine(current, product, option, qty), products)),
    [products],
  );
  const setQty = useCallback(
    (key: string, qty: number) => store.set((current) => revalidateCart(setLineQty(current, key, qty), products)),
    [products],
  );
  const remove = useCallback((key: string) => store.set((current) => revalidateCart(removeLine(current, key), products)), [products]);
  const clear = useCallback(() => store.set(() => []), []);

  /** Refreshes saved lines against the catalog after sign-in or an ERP update. */
  const syncProducts = useCallback((latest: Product[]) => store.set((current) => revalidateCart(current, latest)), []);

  /** Distinct lines, for the header badge: 2 000 bricks and 10 bags are two items. */
  const count = items.length;

  return { items, count, ready, add, setQty, remove, clear, syncProducts };
}
