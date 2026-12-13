import Link from "next/link";

import { ProductRows } from "@/components/product/ProductRows";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { rowItem } from "@/lib/materials/rows";
import type { DepartmentSummary } from "@/lib/storefront/catalog";
import type { Product } from "@/lib/storefront/types";

import styles from "./Shelf.module.css";

/** A few goods of one department as a short price list. */
export function Shelf({ department, products }: { department: DepartmentSummary; products: Product[] }) {
  return (
    <article className={styles.shelf}>
      <h3 className={styles.title}>
        <DepartmentIcon id={department.id} size={30} />
        {department.title}
      </h3>
      <ProductRows items={products.map((p) => rowItem(p))} />
      <Link href={`/catalog?d=${department.id}`} className={styles.all}>
        Barchasi, {department.count} ta
      </Link>
    </article>
  );
}
