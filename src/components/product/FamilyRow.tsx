"use client";

import Link from "next/link";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { SafeImage } from "@/components/ui/SafeImage";
import { Swatch } from "@/components/ui/Swatch";
import { inStock, type Row } from "@/lib/materials/rows";
import { isRenderableImageUrl } from "@/lib/storefront/images";

import { BuyControls } from "./BuyControls";
import styles from "./FamilyRow.module.css";
import { NailRail } from "./NailRail";

/** More sizes than this start folded: a wallpaper corner comes in 22 numbers. */
const MAX_CHIPS = 16;

/**
 * One kind of goods with all its sizes: pick a size and the price, article
 * and cart button follow. A product with no other sizes is the same row
 * without chips.
 */
export function FamilyRow({ row, showImages = true }: { row: Row; showImages?: boolean }) {
  const { items } = row;
  const [selected, setSelected] = useState(() => Math.max(0, items.findIndex(inStock)));
  const [all, setAll] = useState(false);
  const item = items[selected];
  const option = item.options[0];
  const some = items.some(inStock);
  const shown = all || items.length <= MAX_CHIPS + 2 ? items : items.slice(0, MAX_CHIPS);
  const href = `/product/${item.id}`;
  const photo = showImages && isRenderableImageUrl(item.image);

  return (
    <article className={styles.row}>
      {photo && (
        <Link href={href} className={styles.photo} tabIndex={-1} aria-hidden>
          <SafeImage src={item.image} alt="" sizes="96px" />
        </Link>
      )}
      <div className={styles.main}>
        <h3 className={styles.title}>
          <Link href={href}>{row.title}</Link>
          {row.nails && <span className={styles.hint}> uzunligi, mm</span>}
        </h3>
        {row.nails ? (
          <NailRail sizes={row.nails} selected={selected} onSelect={setSelected} scale={0.72} />
        ) : (
          items.length > 1 && (
            <div className={styles.chips} role="radiogroup" aria-label={`${row.title}: o‘lchami`}>
              {shown.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={i === selected}
                  // Struck through only where the row has something else to offer.
                  className={`${styles.chip} ${some && !inStock(x) ? styles.gone : ""}`}
                  onClick={() => setSelected(i)}
                >
                  {x.hex && <Swatch hex={x.hex} size={18} />}
                  {x.label}
                </button>
              ))}
              {shown.length < items.length && (
                <Button variant="ghost" className={styles.more} onClick={() => setAll(true)}>
                  Yana {items.length - shown.length} ta
                </Button>
              )}
            </div>
          )
        )}
      </div>

      <div className={styles.buy}>
        {option ? (
          <>
            <div className={styles.priceRow}>
              <Price amount={option.price} original={option.originalPrice} per={option.unit} />
              <span className={styles.sku}>{item.sku}</span>
            </div>
            {item.options.length > 1 ? (
              <ButtonLink href={href} block>
                Tanlash
              </ButtonLink>
            ) : (
              <BuyControls key={item.id} product={item} option={option} />
            )}
          </>
        ) : (
          <ButtonLink href={href} variant="secondary" block>
            Batafsil
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
