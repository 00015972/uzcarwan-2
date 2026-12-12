import { ProductGrid } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import type { Product } from "@/lib/storefront/types";

import styles from "./ProductSection.module.css";
import { SectionHeading } from "./SectionHeading";

export function ProductSection({ index, title, href, products, eagerCount = 0, showKind = true }: { index?: string; title: string; href?: string; products: Product[]; eagerCount?: number; showKind?: boolean }) {
  return (
    <Container className={styles.section}>
      <SectionHeading index={index} title={title} href={href} />
      <ProductGrid products={products} eagerCount={eagerCount} showKind={showKind} />
    </Container>
  );
}
