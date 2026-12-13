import { Check } from "lucide-react";
import Link from "next/link";

import type { CatalogFilters } from "@/lib/storefront/catalog";

import styles from "./FilterBar.module.css";
import { catalogHref } from "./params";
import { SortSelect } from "./SortSelect";

export interface Tab {
  key: string;
  label: string;
  count: number;
  href: string;
  active: boolean;
}

/**
 * Types as tabs, then brands, stock and sorting in one line. Every filter is
 * a link to the filtered address, so it works before any script loads and
 * can be shared. Both lines slide sideways on phones.
 */
export function FilterBar({ filters, tabs, brands }: { filters: CatalogFilters; tabs: Tab[]; brands: { brand: string; count: number }[] }) {
  const toggle = (brand: string) => (filters.brands.includes(brand) ? filters.brands.filter((b) => b !== brand) : [...filters.brands, brand]);
  return (
    <div className={styles.bar}>
      {tabs.length > 1 && (
        <nav className={styles.tabs} aria-label="Turlari">
          {tabs.map((tab) => (
            <Link key={tab.key} href={tab.href} className={styles.tab} aria-current={tab.active ? "true" : undefined} scroll={false}>
              {tab.label}
              <span>{tab.count}</span>
            </Link>
          ))}
        </nav>
      )}
      <div className={styles.line}>
        <div className={styles.checks}>
          <Link href={catalogHref(filters, { inStockOnly: !filters.inStockOnly })} className={styles.check} aria-current={filters.inStockOnly ? "true" : undefined} scroll={false}>
            <Box />
            Omborda bor
          </Link>
          {brands.map(({ brand, count }) => (
            <Link
              key={brand}
              href={catalogHref(filters, { brands: toggle(brand) })}
              className={styles.check}
              aria-current={filters.brands.includes(brand) ? "true" : undefined}
              scroll={false}
            >
              <Box />
              {brand} <span>{count}</span>
            </Link>
          ))}
        </div>
        <SortSelect filters={filters} />
      </div>
    </div>
  );
}

function Box() {
  return (
    <span className={styles.box} aria-hidden>
      <Check size={14} strokeWidth={3} />
    </span>
  );
}
