"use client";

import { ArrowLeft, Calculator, LayoutGrid, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCustomer } from "@/lib/customer/useCustomer";

import styles from "./NavActions.module.css";
import { useShopUi } from "./ShopUi";

/** The orange "Katalog" button: opens the departments menu. */
export function DepartmentsButton({ className }: { className?: string }) {
  const { open, overlay } = useShopUi();
  return (
    <button type="button" className={className} onClick={() => open("menu")} aria-haspopup="dialog" aria-expanded={overlay === "menu"}>
      <LayoutGrid size={20} strokeWidth={2.2} aria-hidden />
      Katalog
    </button>
  );
}

/** The phone header's search field: a button shaped like one, which opens the search screen. */
export function SearchTrigger({ className }: { className?: string }) {
  const { open } = useShopUi();
  return (
    <button type="button" className={className} onClick={() => open("search")} aria-haspopup="dialog">
      <Search size={18} strokeWidth={2.2} aria-hidden />
      Mahsulot qidirish
    </button>
  );
}

export function CalculatorLink({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <Link href="/calculator" className={className} aria-current={pathname.startsWith("/calculator") ? "page" : undefined}>
      <Calculator size={22} strokeWidth={1.9} aria-hidden />
      Kalkulyator
    </Link>
  );
}

/** "Kirish" until the customer has signed in, then "Kabinet". */
export function AccountLink({ className }: { className?: string }) {
  const pathname = usePathname();
  const { customer, ready } = useCustomer();
  const name = ready && customer ? customer.name || customer.customer_name || "" : "";
  return (
    <Link href="/account" className={className} aria-current={pathname.startsWith("/account") ? "page" : undefined} aria-label={name ? `Kabinet: ${name}` : undefined}>
      <User size={22} strokeWidth={1.9} aria-hidden />
      {ready && customer ? "Kabinet" : "Kirish"}
    </Link>
  );
}

export function BackButton({ fallback = "/catalog" }: { fallback?: string }) {
  const { back } = useShopUi();
  return (
    <button type="button" className={styles.back} onClick={() => back(fallback)}>
      <ArrowLeft size={16} aria-hidden />
      Orqaga
    </button>
  );
}
