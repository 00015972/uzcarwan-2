"use client";

import { Calculator, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Swatch } from "@/components/ui/Swatch";
import { defaultOption, productGallery, productOptions, type BuyOption } from "@/lib/materials/options";
import { kindInfo, paintInfo } from "@/lib/materials/paint";
import type { Row } from "@/lib/materials/rows";
import { productSpecs } from "@/lib/materials/specs";
import { isRenderableImageUrl } from "@/lib/storefront/images";
import type { Product } from "@/lib/storefront/types";

import { BuyBox } from "./BuyBox";
import { Gallery } from "./Gallery";
import { OptionPicker } from "./OptionPicker";
import styles from "./ProductDetail.module.css";
import { SpecTable } from "./SpecTable";

/**
 * The product page body. With a photo it leads on the left; most goods here
 * have none, and then the name, sizes and data take its place instead of an
 * empty frame. The chosen unit or variant is kept in the URL (`?o=v501`), so
 * a shared link opens on it.
 */
export function ProductDetail({
  product,
  family,
  initialOption,
  showStock,
  showImages,
}: {
  product: Product;
  /** The product with its other sizes or shades, when it has any. */
  family: Row | null;
  initialOption: string | null;
  showStock: boolean;
  showImages: boolean;
}) {
  const options = productOptions(product);
  const [optionKey, setOptionKey] = useState(() => defaultOption(options, initialOption)?.key ?? "base");
  const option = options.find((o) => o.key === optionKey) ?? options[0];

  const gallery = showImages ? productGallery(product).filter(isRenderableImageUrl) : [];
  const [photo, setPhoto] = useState(option?.image || product.image || gallery[0]);
  const type = kindInfo(paintInfo(product).kind);

  const selectOption = (next: BuyOption) => {
    setOptionKey(next.key);
    if (next.image) setPhoto(next.image);
    window.history.replaceState(null, "", next.key === "base" ? window.location.pathname : `?o=${next.key}`);
  };

  return (
    <div className={`${styles.detail} ${gallery.length ? styles.withPhoto : ""}`}>
      {gallery.length > 0 && (
        <div className={styles.media}>
          <Gallery images={gallery} active={photo} onSelect={setPhoto} alt={`${product.name} ${option?.variantId ? option.label : ""}`.trim()} />
        </div>
      )}

      <div className={styles.head}>
        <h1 className={styles.title}>{product.name}</h1>
        {option?.sku && <p className={styles.sku}>Artikul: {option.sku}</p>}
        {family && (
          <nav className={styles.sizes} aria-label={family.items[0].hex ? "Ranglari" : "O‘lchamlari"}>
            <p className={styles.sizesLabel}>{family.items[0].hex ? "Ranglari" : "Boshqa o‘lchamlari"}</p>
            <ul>
              {family.items.map((item) => (
                <li key={item.id}>
                  <Link href={`/product/${item.id}`} className={styles.size} aria-current={item.id === product.id ? "page" : undefined} scroll={false}>
                    {item.hex && <Swatch hex={item.hex} size={18} />}
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className={styles.buy}>
        {options.length > 1 && <OptionPicker options={options} selectedKey={option.key} onSelect={selectOption} showStock={showStock} />}
        {option ? (
          // Keyed by option, so the quantity starts fresh for each one.
          <BuyBox key={option.key} product={product} option={option} showStock={showStock} />
        ) : (
          <p className={styles.unavailable}>Bu mahsulot hozircha onlayn sotilmaydi.</p>
        )}
        {type && (
          <Link href={`/calculator?kind=${type.id}`} className={styles.calcLink}>
            <Calculator size={22} aria-hidden />
            <span>
              <strong>Nechta banka kerak?</strong>
              <span>{type.title} uchun kalkulyator</span>
            </span>
            <ChevronRight size={18} aria-hidden />
          </Link>
        )}
      </div>

      <div className={styles.about}>
        {option && (
          <section>
            <h2 className={styles.subheading}>Ma’lumotlar</h2>
            <SpecTable rows={productSpecs(product, option)} />
          </section>
        )}
        {product.description?.trim() && (
          <section>
            <h2 className={styles.subheading}>Tavsif</h2>
            <p className={styles.description}>{product.description}</p>
          </section>
        )}
      </div>
    </div>
  );
}
