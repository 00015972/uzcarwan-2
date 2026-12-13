"use client";

import { useRef, useState } from "react";

import { useShopUi } from "@/components/layout/ShopUi";
import { Button } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { cartFeedback } from "@/lib/cart/feedback";
import { capFor, lineKey, type CartProduct } from "@/lib/cart/lines";
import { commitQty, stepQty } from "@/lib/cart/quantity";
import { useCart } from "@/lib/cart/useCart";
import type { BuyOption } from "@/lib/materials/options";
import { minQty, roundQty } from "@/lib/materials/units";
import { fmtNumber, som } from "@/lib/storefront/currency";

import styles from "./BuyControls.module.css";

/**
 * Quantity and "Savatga" for one product, in its own unit: kilograms and
 * metres in tenths, pieces whole. Give it the product's id as `key` where the
 * selection changes, so each size starts from its own quantity.
 */
export function BuyControls({
  product,
  option,
  stacked = false,
  showTotal = false,
}: {
  product: CartProduct;
  option: BuyOption;
  /** The button under the stepper instead of beside it. */
  stacked?: boolean;
  showTotal?: boolean;
}) {
  const { items, add } = useCart();
  const { open } = useShopUi();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [qty, setQty] = useState(1);

  if (!option.inStock) return <p className={styles.out}>Hozir omborda yo‘q</p>;

  const inCart = items.find((x) => x.key === lineKey(product.id, option.key));
  const min = minQty(option.decimal);
  const left = Math.max(0, roundQty(capFor(items, product.id, option) - (inCart?.qty ?? 0), option.decimal));
  const value = Math.max(min, Math.min(qty, left));
  const limits = { max: left, decimal: option.decimal };

  return (
    <div className={`${styles.controls} ${stacked ? styles.stacked : ""}`}>
      <div className={styles.row}>
        <Stepper
          label={`${product.name}: miqdori`}
          value={value}
          decimal={option.decimal}
          suffix={option.unit}
          canDecrease={value > min}
          canIncrease={stepQty(value, 1, limits) > value}
          onStep={(direction) => setQty(stepQty(value, direction, limits))}
          onCommit={(draft) => {
            const next = commitQty(draft, limits);
            if (next != null) setQty(next);
          }}
        />
        {showTotal && (
          <p className={styles.total}>
            <span>Jami</span>
            <strong>{som(option.price * value)}</strong>
          </p>
        )}
        <Button
          ref={buttonRef}
          className={styles.add}
          disabled={left < min}
          aria-label={`${product.name}: savatga qo‘shish`}
          onClick={() => {
            add(product, option, value);
            cartFeedback(buttonRef.current);
            setQty(1);
          }}
        >
          {stacked ? "Savatga qo‘shish" : "Savatga"}
        </Button>
      </div>
      {inCart && (
        <button type="button" className={styles.inCart} onClick={() => open("cart")}>
          Savatda {fmtNumber(inCart.qty)} {inCart.unit}
          {left < min ? ", ombordagi hammasi" : ""}
        </button>
      )}
    </div>
  );
}
