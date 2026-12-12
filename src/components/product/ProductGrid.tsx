import type { Product } from "@/lib/storefront/types";

import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

/** `showKind` is off where the surrounding page already names the paint type. */
export function ProductGrid({ products, eagerCount = 0, showKind = true }: { products: Product[]; eagerCount?: number; showKind?: boolean }) {
  return (
    <ul className={styles.grid}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} eager={index < eagerCount} showKind={showKind} />
        </li>
      ))}
    </ul>
  );
}
