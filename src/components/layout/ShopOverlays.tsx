"use client";

import { ChevronRight, Minus, Plus, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SafeImage } from "@/components/ui/SafeImage";
import { Swatch } from "@/components/ui/Swatch";
import { CartLine } from "@/features/cart/CartLine";
import { totalsInput } from "@/lib/cart/lines";
import { useCart } from "@/lib/cart/useCart";
import { isOutOfStock } from "@/lib/materials/options";
import { paintInfo, type PaintKind } from "@/lib/materials/paint";
import { colorsInCatalog, hasRealCategories, kindsInCatalog, productsInCategory } from "@/lib/storefront/catalog";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { groupTotal } from "@/lib/storefront/currency";

import { SearchBox } from "./SearchBox";
import styles from "./ShopOverlays.module.css";
import { useShopUi } from "./ShopUi";

/**
 * The catalog by paint type and colour, then by ERP category once the shop
 * has made some (searchable, with subcategories folding under their parent).
 */
function CategoryDrawer() {
  const { close } = useShopUi();
  const { categories, categoryImages, products } = useCatalog();
  const [query, setQuery] = useState("");
  const selected = typeof window === "undefined" ? null : Number(new URLSearchParams(window.location.search).get("category"));
  const [expanded, setExpanded] = useState<number[]>(() =>
    categories.filter((c) => categories.some((child) => child.parentId === c.id && child.id === selected)).map((c) => c.id),
  );
  const q = query.trim().toLowerCase();
  const tops = categories.filter((c) => !c.parentId);
  const kinds = kindsInCatalog(products);
  const colors = colorsInCatalog(products);
  const showCategories = hasRealCategories(categories);
  // The type's photo comes from its line with the most sizes, like the home page's.
  const lineSize = (p: (typeof products)[number]) => products.filter((x) => paintInfo(x).seriesKey === paintInfo(p).seriesKey).length;
  const kindPhoto = (kind: PaintKind) =>
    products.filter((p) => paintInfo(p).kind === kind && !isOutOfStock(p) && p.image).sort((a, b) => lineSize(b) - lineSize(a))[0]?.image;

  return (
    <Dialog title="Katalog" onClose={close} side>
      <Link href="/catalog" className={styles.all} onClick={close}>
        Barcha mahsulotlar
        <span className={styles.count}>{products.length}</span>
        <ChevronRight size={18} aria-hidden />
      </Link>

      {kinds.length > 0 && (
        <ul className={styles.categories} aria-label="Turlari">
          {kinds.map((k) => (
            <li key={k.id}>
              <div className={styles.category}>
                <span className={styles.thumb}>
                  <SafeImage src={kindPhoto(k.id)} alt="" sizes="48px" />
                </span>
                <Link href={`/catalog?kind=${k.id}`} onClick={close} className={styles.kind}>
                  <span>
                    {k.title}
                    <span className={styles.kindUse}>{k.use}</span>
                  </span>
                  <span className={styles.count}>{k.count}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      {colors.length > 0 && (
        <>
          <p className={styles.groupTitle}>Ranglar</p>
          <ul className={styles.colors}>
            {colors.map((c) => (
              <li key={c.id}>
                <Link href={`/catalog?color=${c.id}`} onClick={close} className={styles.color}>
                  <Swatch hex={c.hex} size={18} />
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {showCategories && (
        <>
          <p className={styles.groupTitle}>Bo‘limlar</p>
          <label className={styles.search}>
            <span className="sr-only">Bo‘limlarni qidirish</span>
            <input placeholder="Bo‘limni qidirish..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <ul className={styles.categories}>
            {tops.map((top) => {
              const children = categories.filter((c) => c.parentId === top.id);
              const matched = top.name.toLowerCase().includes(q);
              const visible = children.filter((c) => matched || c.name.toLowerCase().includes(q));
              if (q && !matched && !visible.length) return null;
              const isOpen = expanded.includes(top.id) || Boolean(q);
              return (
                <li key={top.id}>
                  <div className={styles.category}>
                    <span className={styles.thumb}>
                      <SafeImage src={categoryImages[top.id]} alt="" sizes="48px" />
                    </span>
                    <Link href={`/catalog?category=${top.id}`} aria-current={selected === top.id ? "page" : undefined} onClick={close}>
                      {top.name}
                      <span className={styles.count}>{productsInCategory(products, top.id).length}</span>
                    </Link>
                    {children.length > 0 && (
                      <button
                        type="button"
                        aria-label={`${top.name}: kichik bo‘limlar`}
                        aria-expanded={isOpen}
                        className={styles.expand}
                        onClick={() => setExpanded((old) => (old.includes(top.id) ? old.filter((id) => id !== top.id) : [...old, top.id]))}
                      >
                        {isOpen ? <Minus size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
                      </button>
                    )}
                  </div>
                  {children.length > 0 && isOpen && (
                    <ul className={styles.children}>
                      <li>
                        <Link href={`/catalog?category=${top.id}`} onClick={close}>
                          Barchasi
                        </Link>
                      </li>
                      {visible.map((child) => (
                        <li key={child.id}>
                          <Link href={`/catalog?category=${child.id}`} aria-current={child.id === selected ? "page" : undefined} onClick={close}>
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          {q && !categories.some((c) => c.name.toLowerCase().includes(q)) && <p className={styles.note}>Bo‘lim topilmadi.</p>}
        </>
      )}

      <Link href="/calculator" className={styles.calcLink} onClick={close}>
        <span>
          <strong>Bo‘yoq kalkulyatori</strong>
          <span>Xona yoki yuza uchun nechta banka kerakligini hisoblang</span>
        </span>
        <ChevronRight size={18} aria-hidden />
      </Link>
    </Dialog>
  );
}

/** The cart over whatever page is open, with totals and the delivery note. */
function CartSheet() {
  const { close } = useShopUi();
  const { items, ready, setQty, remove } = useCart();
  return (
    <Dialog
      title={`Savat${ready && items.length ? ` · ${items.length}` : ""}`}
      onClose={close}
      side
      footer={
        items.length > 0 && (
          <>
            <p className={styles.total}>
              <span>Jami</span>
              <strong>{groupTotal(totalsInput(items))}</strong>
            </p>
            <div className={styles.actions}>
              <ButtonLink href="/cart" variant="secondary" onClick={close}>
                Savat
              </ButtonLink>
              <ButtonLink href="/checkout" onClick={close}>
                Rasmiylashtirish
              </ButtonLink>
            </div>
          </>
        )
      }
    >
      {!ready ? (
        <p>Yuklanmoqda...</p>
      ) : items.length ? (
        <ul
          className={styles.cartLines}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) close();
          }}
        >
          {items.map((item) => (
            <CartLine key={item.key} item={item} onQty={(qty) => setQty(item.key, qty)} onRemove={() => remove(item.key)} />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <ShoppingCart size={36} aria-hidden />
          <p className={styles.emptyTitle}>Savat bo‘sh</p>
          <p>Mahsulot sahifasida miqdorni tanlab, savatga qo‘shing.</p>
          <Button onClick={close}>Xaridni davom ettirish</Button>
        </div>
      )}
    </Dialog>
  );
}

export function ShopOverlays() {
  const { overlay, close } = useShopUi();
  if (overlay === "catalog") return <CategoryDrawer />;
  if (overlay === "cart") return <CartSheet />;
  if (overlay === "search")
    return (
      <Dialog title="Qidiruv" onClose={close}>
        <SearchBox expanded onNavigate={close} />
      </Dialog>
    );
  return null;
}
