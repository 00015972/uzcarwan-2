"use client";

import { Calculator, House, LayoutGrid, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCart } from "@/lib/cart/useCart";

import badge from "./CartButton.module.css";
import styles from "./MobileNav.module.css";
import { useShopUi } from "./ShopUi";

const ITEMS = [
  { id: "home", href: "/", label: "Asosiy", Icon: House },
  { id: "menu", href: null, label: "Katalog", Icon: LayoutGrid },
  { id: "calculator", href: "/calculator", label: "Hisoblash", Icon: Calculator },
  { id: "cart", href: null, label: "Savat", Icon: ShoppingCart },
  { id: "account", href: "/account", label: "Kabinet", Icon: User },
] as const;

/**
 * The phone tab bar, as on the old qurilish site: home, the departments menu,
 * the calculator, the cart and the account. From 860px the header has them.
 */
export function MobileNav() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const { open, overlay, close } = useShopUi();

  return (
    <nav className={styles.nav} aria-label="Asosiy navigatsiya">
      {ITEMS.map(({ id, href, label, Icon }) => {
        // An open overlay is where the customer is; otherwise the page is.
        const active = overlay
          ? overlay === id
          : id === "home"
            ? pathname === "/"
            : id === "menu"
              ? pathname.startsWith("/catalog")
              : id === "cart"
                ? pathname.startsWith("/cart") || pathname.startsWith("/checkout")
                : pathname.startsWith(`/${id}`);
        const content = (
          <>
            <span className={badge.icon} data-cart-target={id === "cart" ? "" : undefined}>
              <Icon size={22} strokeWidth={active ? 2.3 : 1.8} aria-hidden />
              {id === "cart" && ready && count > 0 && <span className={badge.badge}>{count > 99 ? "99+" : count}</span>}
            </span>
            {label}
          </>
        );
        return href ? (
          <Link
            key={id}
            href={href}
            className={styles.item}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              close();
              if (href === "/" && pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            {content}
          </Link>
        ) : (
          <button
            key={id}
            type="button"
            className={styles.item}
            aria-pressed={active}
            aria-haspopup="dialog"
            aria-label={id === "cart" ? `Savat, ${ready ? count : 0} xil mahsulot` : undefined}
            onClick={() => (overlay === id ? close() : open(id))}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}
