import Link from "next/link";

import { Swatch } from "@/components/ui/Swatch";
import type { PaintColor, PaintKindInfo } from "@/lib/materials/paint";
import { hasRealCategories, topCategories, type CatalogFilters } from "@/lib/storefront/catalog";
import type { Category } from "@/lib/storefront/types";

import styles from "./FilterPanel.module.css";
import { catalogHref } from "./params";

type Counted<T> = T & { count: number };

/**
 * Paint type, colour, ERP category and availability filters. Every option is
 * a link to the filtered URL, so filtering works before any script loads and
 * can be shared. Categories show only once the shop has made some in the ERP.
 */
export function FilterPanel({
  filters,
  kinds,
  colors,
  categories,
  categoryCounts,
  total,
}: {
  filters: CatalogFilters;
  kinds: Counted<PaintKindInfo>[];
  colors: Counted<PaintColor>[];
  categories: Category[];
  categoryCounts: Record<number, number>;
  total: number;
}) {
  const hasFilters = filters.categoryId != null || filters.kind != null || filters.color != null || filters.inStockOnly;

  return (
    <div className={styles.panel}>
      {kinds.length > 0 && (
        <section className={styles.group}>
          <h2 className={styles.heading}>Turi</h2>
          <ul className={styles.categories}>
            <li>
              <Link href={catalogHref(filters, { kind: null })} className={styles.category} aria-current={filters.kind == null ? "true" : undefined} scroll={false}>
                Barchasi
                <span className={styles.count}>{total}</span>
              </Link>
            </li>
            {kinds.map((k) => (
              <li key={k.id}>
                <Link href={catalogHref(filters, { kind: k.id })} className={styles.category} aria-current={filters.kind === k.id ? "true" : undefined} scroll={false}>
                  <span className={styles.kind}>
                    {k.title}
                    <span className={styles.kindUse}>{k.use}</span>
                  </span>
                  <span className={styles.count}>{k.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {colors.length > 0 && (
        <section className={styles.group}>
          <h2 className={styles.heading}>Rangi</h2>
          <ul className={styles.colors}>
            {colors.map((c) => {
              const active = filters.color === c.id;
              return (
                <li key={c.id}>
                  <Link href={catalogHref(filters, { color: active ? null : c.id })} className={styles.color} aria-pressed={active} scroll={false}>
                    <Swatch hex={c.hex} size={18} />
                    {c.label}
                    <span className={styles.count}>{c.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {hasRealCategories(categories) && (
        <section className={styles.group}>
          <h2 className={styles.heading}>Bo&apos;limlar</h2>
          <ul className={styles.categories}>
            <li>
              <Link href={catalogHref(filters, { categoryId: null })} className={styles.category} aria-current={filters.categoryId == null ? "true" : undefined} scroll={false}>
                Barchasi
                <span className={styles.count}>{total}</span>
              </Link>
            </li>
            {topCategories(categories).map((c) => {
              const children = categories.filter((child) => child.parentId === c.id);
              return (
                <li key={c.id}>
                  <Link href={catalogHref(filters, { categoryId: c.id })} className={styles.category} aria-current={filters.categoryId === c.id ? "true" : undefined} scroll={false}>
                    {c.name}
                    <span className={styles.count}>{categoryCounts[c.id] ?? 0}</span>
                  </Link>
                  {children.length > 0 && (
                    <ul className={styles.children}>
                      {children.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={catalogHref(filters, { categoryId: child.id })}
                            className={styles.category}
                            aria-current={filters.categoryId === child.id ? "true" : undefined}
                            scroll={false}
                          >
                            {child.name}
                            <span className={styles.count}>{categoryCounts[child.id] ?? 0}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className={styles.group}>
        <h2 className={styles.heading}>Mavjudligi</h2>
        <Link href={catalogHref(filters, { inStockOnly: !filters.inStockOnly })} className={styles.toggle} aria-pressed={filters.inStockOnly} scroll={false}>
          <span className={styles.check} aria-hidden />
          Faqat omborda borlari
        </Link>
      </section>

      {hasFilters && (
        <Link href={catalogHref({ ...filters, categoryId: null, kind: null, color: null, inStockOnly: false })} className={styles.reset}>
          Filtrlarni tozalash
        </Link>
      )}
    </div>
  );
}
