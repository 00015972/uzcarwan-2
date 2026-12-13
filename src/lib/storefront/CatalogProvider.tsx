"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { DepartmentSummary } from "./catalog";
import type { Product } from "./types";

interface CatalogContextValue {
  departments: DepartmentSummary[];
  /** How many products the shop has, known before the list itself is loaded. */
  total: number;
  showImages: boolean;
  showStock: boolean;
  /** Empty until `load` has been called and answered. */
  products: Product[];
  status: "idle" | "loading" | "ready" | "failed";
  load: () => void;
  /** Fetches the list again, past any cache: stock moved. */
  reload: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

/**
 * Menus and settings come with the page; the product list is fetched once,
 * when something first needs all of it (search, a saved cart). `version`
 * changes with the signed-in customer, whose prices differ.
 */
export function CatalogProvider({
  departments,
  total,
  showImages,
  showStock,
  version,
  children,
}: {
  departments: DepartmentSummary[];
  total: number;
  showImages: boolean;
  showStock: boolean;
  version: string;
  children: ReactNode;
}) {
  const [loaded, setLoaded] = useState<{ version: string; products: Product[]; failed?: boolean } | null>(null);
  const [wanted, setWanted] = useState(false);
  const request = useRef<string | null>(null);
  const fresh = useRef(false);

  const load = useCallback(() => {
    setWanted(true);
    // After a failure, asking again tries again.
    setLoaded((old) => (old?.failed ? null : old));
  }, []);

  const reload = useCallback(() => {
    fresh.current = true;
    setWanted(true);
    setLoaded(null);
  }, []);

  const current = loaded?.version === version ? loaded : null;
  useEffect(() => {
    if (!wanted || current || request.current === version) return;
    request.current = version;
    // The address differs per customer, so one's cached list is never read for another.
    const cache = fresh.current ? "reload" : "default";
    fresh.current = false;
    fetch(`/api/catalog${version ? `?v=${version}` : ""}`, { cache })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<{ products: Product[] }>;
      })
      .then(({ products }) => setLoaded({ version, products }))
      .catch(() => setLoaded({ version, products: [], failed: true }))
      .finally(() => {
        if (request.current === version) request.current = null;
      });
  }, [wanted, current, version]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      departments,
      total,
      showImages,
      showStock,
      products: current?.products ?? [],
      status: current ? (current.failed ? "failed" : "ready") : wanted ? "loading" : "idle",
      load,
      reload,
    }),
    [departments, total, showImages, showStock, current, wanted, load, reload],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("CatalogProvider is required");
  return value;
}
