import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ProductCard, type CardItem } from "@/components/product/ProductCard";

import styles from "./ProductShelf.module.css";
import { SectionHead } from "./SectionHead";

/**
 * A numbered row of product cards. `band` puts it on the orange block with
 * outlined buttons, which slides sideways on phones; otherwise it is a plain
 * grid, two across on phones and four on desktop.
 */
export function ProductShelf({
  number,
  title,
  href,
  items,
  band = false,
  tag,
}: {
  number: number;
  title: string;
  href: string;
  items: CardItem[];
  band?: boolean;
  tag?: string;
}) {
  const id = `shelf-${number}`;
  return (
    <Container className={styles.section}>
      <section className={band ? styles.band : undefined} aria-labelledby={id}>
        <SectionHead number={number} title={title} href={href} dark={band} id={id} />
        <ul className={band ? styles.scroller : styles.grid}>
          {items.map((item) => (
            <li key={item.id}>
              <ProductCard item={item} tag={tag} outlined={band} />
            </li>
          ))}
        </ul>
        {band && (
          <ButtonLink href={href} variant="dark" size="lg" block className={styles.more}>
            Ko‘proq ko‘rsatish
          </ButtonLink>
        )}
      </section>
    </Container>
  );
}
