"use client";

import { useCart } from "@/lib/cart/useCart";

import { useShopUi } from "./ShopUi";

export function CartButton({ className }: { className?: string }) {
  const { count, ready } = useCart();
  const { open } = useShopUi();
  const shown = ready ? count : 0;
  return (
    <button type="button" onClick={() => open("cart")} className={className} aria-label={`Savat, ${shown} xil mahsulot`} aria-haspopup="dialog" data-cart-target>
      Savat{shown > 0 && ` · ${shown > 99 ? "99+" : shown}`}
    </button>
  );
}
