"use client";

import { ShoppingCart } from "lucide-react";

import { useCart } from "@/lib/cart/useCart";

import styles from "./CartButton.module.css";
import { useShopUi } from "./ShopUi";

export function CartButton({ className }: { className?: string }) {
  const { count, ready } = useCart();
  const { open } = useShopUi();
  const shown = ready ? count : 0;
  return (
    <button type="button" onClick={() => open("cart")} className={className} aria-label={`Savat, ${shown} xil mahsulot`} aria-haspopup="dialog">
      <span className={styles.icon} data-cart-target>
        <ShoppingCart size={22} strokeWidth={1.9} aria-hidden />
        {shown > 0 && <span className={styles.badge}>{shown > 99 ? "99+" : shown}</span>}
      </span>
      Savat
    </button>
  );
}
