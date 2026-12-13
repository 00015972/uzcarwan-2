import Link from "next/link";

import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import type { CatalogFilters, DepartmentSummary } from "@/lib/storefront/catalog";

import styles from "./DepartmentNav.module.css";
import { catalogHref } from "./params";

/**
 * The departments beside the list on wide screens. During a search it lists
 * where the results are, and picking one narrows them.
 */
export function DepartmentNav({ departments, filters, total }: { departments: DepartmentSummary[]; filters: CatalogFilters; total: number }) {
  const href = (department: CatalogFilters["department"]) => catalogHref({ ...filters, type: null, brands: [], department });
  return (
    <nav className={styles.nav} aria-label="Bo‘limlar">
      <Link href={href(null)} className={styles.item} aria-current={filters.department ? undefined : "page"}>
        <span className={styles.title}>{filters.query ? "Barcha natijalar" : "Barcha mahsulotlar"}</span>
        <span className={styles.count}>{total}</span>
      </Link>
      {departments.map((d) => (
        <Link key={d.id} href={href(d.id)} className={styles.item} aria-current={filters.department === d.id ? "page" : undefined}>
          <DepartmentIcon id={d.id} size={22} />
          <span className={styles.title}>{d.title}</span>
          <span className={styles.count}>{d.count}</span>
        </Link>
      ))}
    </nav>
  );
}
