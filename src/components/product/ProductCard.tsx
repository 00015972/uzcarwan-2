"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { SafeImage } from "@/components/ui/SafeImage";
import { Stepper } from "@/components/ui/Stepper";
import { Swatch } from "@/components/ui/Swatch";
import { cartFeedback } from "@/lib/cart/feedback";
import { lineKey } from "@/lib/cart/lines";
import { commitQty, stepQty } from "@/lib/cart/quantity";
import { useCart } from "@/lib/cart/useCart";
import { isLowStock, optionPriceGroups, productOptions } from "@/lib/materials/options";
import { formatKg, kindInfo, packSizes, paintInfo } from "@/lib/materials/paint";
import { minQty } from "@/lib/materials/units";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { fmtNumber } from "@/lib/storefront/currency";
import type { Product } from "@/lib/storefront/types";

import styles from "./ProductCard.module.css";

/**
 * A product tile: the tin, its type and colour, its pack size and the other
 * sizes of the same paint. A product with one way to buy it can be added
 * straight from here, and edited once it is in the cart; one with several
 * units or variants sends the customer to its page to choose.
 */
export function ProductCard({ product, eager = false, showKind = true }: { product: Product; eager?: boolean; showKind?: boolean }) {
  const { showImages, showStock, products } = useCatalog();
  const { items, ready, add, setQty } = useCart();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const options = productOptions(product);
  const available = options.filter((o) => o.inStock);
  const single = options.length === 1 ? options[0] : null;
  const prices = optionPriceGroups(options);
  const href = `/product/${product.id}`;
  const soldOut = available.length === 0;
  const low = single && isLowStock(single);
  const { kind, color, packKg } = paintInfo(product);
  const sizes = packSizes(product, products);

  const line = single && ready ? items.find((x) => x.key === lineKey(product.id, single.key)) : undefined;
  const limits = line ? { max: line.max_qty, decimal: line.decimal } : undefined;

  return (
    <article className={`${styles.card} ${soldOut ? styles.soldOut : ""}`}>
      <Link href={href} className={styles.media} tabIndex={-1} aria-hidden>
        {showImages ? <SafeImage src={product.image} alt="" sizes="(min-width: 1200px) 290px, (min-width: 768px) 30vw, 50vw" eager={eager} /> : <span className={styles.noPhoto} />}
        {soldOut ? (
          <span className={`${styles.badge} ${styles.badgeMuted}`}>Tugagan</span>
        ) : low ? (
          <span className={styles.badge}>Kam qoldi</span>
        ) : null}
        {packKg != null && <span className={styles.pack}>{formatKg(packKg)}</span>}
      </Link>

      <div className={styles.body}>
        {(showKind && kind) || color ? (
          <p className={styles.kind}>
            {color && <Swatch hex={color.hex} size={12} />}
            {[showKind ? kindInfo(kind)?.label : null, color?.label].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        <h3 className={styles.name}>
          <Link href={href}>{product.name}</Link>
        </h3>

        {sizes.length > 1 && (
          <ul className={styles.sizes} aria-label="Hajmlari">
            {sizes.map((size) => (
              <li key={size.id}>
                <Link href={`/product/${size.id}`} className={styles.size} aria-current={size.id === product.id ? "true" : undefined}>
                  {formatKg(paintInfo(size).packKg!)}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.price}>
          {prices.map(({ option, varies }) => (
            <Price
              key={option.key}
              amount={option.curPrice}
              currency={option.currency}
              original={option.originalPrice}
              per={varies || options.length > 1 ? undefined : option.unit}
              from={varies}
              size="md"
            />
          ))}
        </div>

        {showStock && single && !soldOut && Number.isFinite(single.stock) && (
          <p className={`${styles.stock} ${low ? styles.stockLow : ""}`}>
            Omborda: {fmtNumber(single.stock)} {single.unit}
          </p>
        )}
        {options.length > 1 && !soldOut && (
          <p className={styles.stock}>
            {options.some((o) => o.variantId) ? `${options.length} xil tanlov` : options.map((o) => o.unit).join(" · ")}
          </p>
        )}

        <div className={styles.action}>
          {soldOut ? (
            <ButtonLink href={href} variant="secondary" size="sm" block>
              Batafsil
            </ButtonLink>
          ) : !single ? (
            <ButtonLink href={href} variant="dark" size="sm" block>
              Tanlash
            </ButtonLink>
          ) : line && limits ? (
            <Stepper
              size="sm"
              label={`${product.name}: savatdagi miqdor`}
              value={line.qty}
              decimal={line.decimal}
              suffix={line.unit}
              canIncrease={stepQty(line.qty, 1, limits) > line.qty}
              onStep={(direction) => setQty(line.key, direction < 0 && line.qty <= minQty(line.decimal) ? 0 : stepQty(line.qty, direction, limits))}
              onCommit={(draft) => {
                const next = commitQty(draft, limits);
                if (next != null) setQty(line.key, next);
              }}
            />
          ) : (
            <Button
              ref={buttonRef}
              size="sm"
              block
              icon={<ShoppingCart size={16} aria-hidden />}
              onClick={() => {
                add(product, single, 1);
                cartFeedback(buttonRef.current);
              }}
            >
              Savatga
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
