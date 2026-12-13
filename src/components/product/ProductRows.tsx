"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { useShopUi } from "@/components/layout/ShopUi";
import { cartFeedback } from "@/lib/cart/feedback";
import { lineKey } from "@/lib/cart/lines";
import { useCart } from "@/lib/cart/useCart";
import { inStock, type RowItem } from "@/lib/materials/rows";
import { fmtNumber, som } from "@/lib/storefront/currency";

import styles from "./ProductRows.module.css";

/**
 * Products as plain lines: name, price, and one tap to add. A line already in
 * the cart shows how much and opens the cart.
 */
export function ProductRows({ items, onNavigate, className }: { items: RowItem[]; onNavigate?: () => void; className?: string }) {
  const { items: cart, add } = useCart();
  const { open } = useShopUi();

  return (
    <ul className={className}>
      {items.map((item) => {
        const option = item.options.find((o) => o.inStock) ?? item.options[0];
        const line = option && cart.find((x) => x.key === lineKey(item.id, option.key));
        return (
          <li key={item.id} className={styles.row}>
            <Link href={`/product/${item.id}`} className={styles.text} onClick={onNavigate}>
              <span className={styles.name}>{item.name}</span>
              {option && (
                <span className={styles.meta}>
                  <strong>{som(option.price)}</strong> / {option.unit}
                  {!inStock(item) && <span className={styles.out}>omborda yo‘q</span>}
                </span>
              )}
            </Link>
            {line ? (
              <button type="button" className={styles.inCart} onClick={() => open("cart")} aria-label={`${item.name}: savatda ${fmtNumber(line.qty)} ${line.unit}`}>
                {fmtNumber(line.qty)} {line.unit}
              </button>
            ) : (
              option?.inStock &&
              item.options.length === 1 && (
                <button
                  type="button"
                  className={styles.add}
                  aria-label={`${item.name}: savatga qo‘shish`}
                  onClick={(event) => {
                    cartFeedback(event.currentTarget);
                    add(item, option, 1);
                  }}
                >
                  <Plus size={20} aria-hidden />
                </button>
              )
            )}
          </li>
        );
      })}
    </ul>
  );
}
