"use client";

import { Calculator, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Swatch } from "@/components/ui/Swatch";
import { defaultOption, productGallery, productOptions, type BuyOption } from "@/lib/materials/options";
import { formatKg, kindInfo, packSizes, paintInfo } from "@/lib/materials/paint";
import { productSpecs } from "@/lib/materials/specs";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import type { Product } from "@/lib/storefront/types";

import { BuyBox } from "./BuyBox";
import { Gallery } from "./Gallery";
import { OptionPicker } from "./OptionPicker";
import styles from "./ProductDetail.module.css";
import { SpecTable } from "./SpecTable";

/**
 * The product page body. The chosen size or unit is kept in the URL
 * (`?o=v501`), so a shared link opens on it.
 */
export function ProductDetail({ product, initialOption, showStock }: { product: Product; initialOption: string | null; showStock: boolean }) {
  const options = productOptions(product);
  const [optionKey, setOptionKey] = useState(() => defaultOption(options, initialOption)?.key ?? "base");
  const option = options.find((o) => o.key === optionKey) ?? options[0];

  const gallery = productGallery(product);
  const [photo, setPhoto] = useState(option?.image || product.image);
  const { products } = useCatalog();
  const { kind, color } = paintInfo(product);
  const type = kindInfo(kind);
  const sizes = packSizes(product, products);
  const category = [product.category_parent_name, product.category_name?.split(" › ").at(-1)].filter(Boolean).join(" › ") || null;

  const selectOption = (next: BuyOption) => {
    setOptionKey(next.key);
    if (next.image) setPhoto(next.image);
    window.history.replaceState(null, "", next.key === "base" ? window.location.pathname : `?o=${next.key}`);
  };

  return (
    <div className={styles.detail}>
      <div className={styles.media}>
        <Gallery images={gallery} active={photo} onSelect={setPhoto} alt={`${product.name} ${option?.variantId ? option.label : ""}`.trim()} />
      </div>

      <div className={styles.info}>
        <div className={styles.titleBlock}>
          {(type || color) && (
            <p className={styles.category}>
              {color && <Swatch hex={color.hex} size={14} />}
              {[type?.title, color?.label].filter(Boolean).join(" · ")}
            </p>
          )}
          <h1 className={styles.title}>{product.name}</h1>
          {option?.sku && <p className={styles.sku}>Artikul: {option.sku}</p>}
        </div>

        {sizes.length > 1 && (
          <nav className={styles.sizes} aria-label="Hajmi">
            <p className={styles.sizesLabel}>Hajmi</p>
            <ul>
              {sizes.map((size) => (
                <li key={size.id}>
                  <Link href={`/product/${size.id}`} className={styles.size} aria-current={size.id === product.id ? "page" : undefined} scroll={false}>
                    {formatKg(paintInfo(size).packKg!)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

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

      <section className={styles.specs}>
        <h2 className={styles.subheading}>Ma&apos;lumotlar</h2>
        {option && <SpecTable rows={productSpecs(product, option, category)} />}
      </section>

      {product.description?.trim() && (
        <section className={styles.about}>
          <h2 className={styles.subheading}>Tavsif</h2>
          <p className={styles.description}>{product.description}</p>
        </section>
      )}
    </div>
  );
}
