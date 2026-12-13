"use client";

import { ArrowLeft, ChevronRight, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Button, ButtonLink } from "@/components/ui/Button";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { Dialog } from "@/components/ui/Dialog";
import { CartLine } from "@/features/cart/CartLine";
import { cartTotal } from "@/lib/cart/lines";
import { useCart } from "@/lib/cart/useCart";
import { useDialogA11y } from "@/lib/dialog";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { fmtNumber, som } from "@/lib/storefront/currency";

import { SearchBox } from "./SearchBox";
import styles from "./ShopOverlays.module.css";
import { useShopUi } from "./ShopUi";

/** The departments, and on phones everything else the header has no room for. */
function Menu() {
  const { close } = useShopUi();
  const { departments, total } = useCatalog();
  const selected = useSearchParams().get("d");

  return (
    <Dialog title="Bo‘limlar" onClose={close} side="left">
      <ul className={styles.departments}>
        {departments.map((d) => (
          <li key={d.id}>
            <Link href={`/catalog?d=${d.id}`} className={styles.department} aria-current={selected === d.id ? "page" : undefined} onClick={close}>
              <DepartmentIcon id={d.id} size={26} />
              <span className={styles.departmentTitle}>{d.title}</span>
              <span className={styles.count}>{d.count}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/catalog" className={`${styles.department} ${styles.everything}`} onClick={close}>
            <span className={styles.departmentTitle}>Barcha mahsulotlar</span>
            <span className={styles.count}>{fmtNumber(total)}</span>
          </Link>
        </li>
      </ul>
      <ul className={styles.links}>
        <li>
          <Link href="/account" onClick={close}>
            Kabinet
            <ChevronRight size={18} aria-hidden />
          </Link>
        </li>
        <li>
          <Link href="/calculator" onClick={close}>
            Bo‘yoq kalkulyatori
            <ChevronRight size={18} aria-hidden />
          </Link>
        </li>
      </ul>
    </Dialog>
  );
}

/** The cart over whatever page is open. */
function CartSheet() {
  const { close } = useShopUi();
  const { items, ready, setQty, remove } = useCart();
  return (
    <Dialog
      title={`Savat${ready && items.length ? ` · ${items.length}` : ""}`}
      onClose={close}
      side="right"
      footer={
        items.length > 0 && (
          <>
            <p className={styles.total}>
              <span>Jami</span>
              <strong>{som(cartTotal(items))}</strong>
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
          <p>Mahsulot miqdorini tanlab, savatga qo‘shing.</p>
          <Button onClick={close}>Xaridni davom ettirish</Button>
        </div>
      )}
    </Dialog>
  );
}

/** Search as a screen of its own: the field stays on top, the results scroll under it. */
function SearchScreen() {
  const { close } = useShopUi();
  const ref = useDialogA11y(true, close);
  return (
    <div ref={ref} className={styles.searchScreen} role="dialog" aria-modal="true" aria-label="Qidiruv" tabIndex={-1}>
      <button type="button" className={styles.searchBack} onClick={close} aria-label="Orqaga">
        <ArrowLeft size={24} aria-hidden />
      </button>
      <SearchBox screen onNavigate={close} />
    </div>
  );
}

export function ShopOverlays() {
  const { overlay } = useShopUi();
  if (overlay === "menu") return <Menu />;
  if (overlay === "cart") return <CartSheet />;
  if (overlay === "search") return <SearchScreen />;
  return null;
}
