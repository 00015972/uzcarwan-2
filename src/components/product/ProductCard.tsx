"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { useShopUi } from "@/components/layout/ShopUi";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { SafeImage } from "@/components/ui/SafeImage";
import { cartFeedback } from "@/lib/cart/feedback";
import { lineKey } from "@/lib/cart/lines";
import { useCart } from "@/lib/cart/useCart";
import type { DepartmentId } from "@/lib/materials/departments";
import type { RowItem } from "@/lib/materials/rows";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { fmtNumber } from "@/lib/storefront/currency";
import { isRenderableImageUrl } from "@/lib/storefront/images";

import styles from "./ProductCard.module.css";

export interface CardItem extends RowItem {
  department: DepartmentId;
}

/**
 * A product as a block: photo (or the department's icon), name, price per
 * unit and one button. The button follows the same rules as the catalog
 * rows: one tap adds a product sold one way and in stock; a product with
 * sizes or units opens its page; a product in the cart opens the cart.
 */
export function ProductCard({ item, tag, outlined = false }: { item: CardItem; tag?: string; outlined?: boolean }) {
  const { items: cart, add } = useCart();
  const { open } = useShopUi();
  const { showImages } = useCatalog();
  const href = `/product/${item.id}`;
  const option = item.options.find((o) => o.inStock) ?? item.options[0];
  // With sizes or units, the lowest price the customer can actually buy at.
  const available = item.options.filter((o) => o.inStock);
  const cheapest = [...(available.length ? available : item.options)].sort((a, b) => a.price - b.price)[0];
  const line = option && cart.find((x) => x.key === lineKey(item.id, option.key));
  const photo = showImages && isRenderableImageUrl(item.image);
  const button = `${styles.button} ${outlined ? styles.outlined : ""}`;

  return (
    <article className={styles.card}>
      <Link href={href} className={`${styles.media} ${photo ? styles.photo : ""}`} tabIndex={-1} aria-hidden>
        {photo ? <SafeImage src={item.image} alt="" sizes="(min-width: 860px) 280px, 50vw" /> : <DepartmentIcon id={item.department} size={56} className={styles.placeholder} />}
        {tag && <span className={styles.tag}>{tag}</span>}
      </Link>
      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link href={href}>{item.name}</Link>
        </h3>
        {cheapest && (
          <p className={styles.price}>
            <strong>{fmtNumber(Math.round(cheapest.price))}</strong> {item.options.length > 1 ? "so‘mdan" : "so‘m"} / {cheapest.unit}
          </p>
        )}
        {line ? (
          <button type="button" className={`${button} ${styles.inCart}`} onClick={() => open("cart")}>
            Savatda: {fmtNumber(line.qty)} {line.unit}
          </button>
        ) : !option?.inStock ? (
          <p className={styles.out}>Omborda yo‘q</p>
        ) : item.options.length > 1 ? (
          <Link href={href} className={button}>
            Tanlash
          </Link>
        ) : (
          <button
            type="button"
            className={button}
            aria-label={`${item.name}: savatga qo‘shish`}
            onClick={(event) => {
              cartFeedback(event.currentTarget);
              add(item, option, 1);
            }}
          >
            <ShoppingCart size={18} strokeWidth={2.2} aria-hidden />
            Savatga qo‘shish
          </button>
        )}
      </div>
    </article>
  );
}
