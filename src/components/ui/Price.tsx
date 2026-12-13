import { som } from "@/lib/storefront/currency";

import styles from "./Price.module.css";

/**
 * "56 000 so‘m / dona", with the old price struck through when discounted.
 * Always so'm: the currency to pay in is chosen at checkout.
 */
export function Price({ amount, original, per, size = "md" }: { amount: number; original?: number | null; per?: string; size?: "md" | "xl" }) {
  const discounted = original != null && original > amount;
  const percent = discounted ? Math.round((1 - amount / original) * 100) : 0;
  return (
    <span className={`${styles.price} ${styles[size]}`}>
      <span className={styles.amount}>{som(amount)}</span>
      {per && <span className={styles.per}>/ {per}</span>}
      {discounted && <s className={styles.original}>{som(original)}</s>}
      {percent > 0 && percent < 100 && <span className={styles.discount}>−{percent}%</span>}
    </span>
  );
}
