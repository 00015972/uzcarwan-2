"use client";

import { ArrowLeft, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCustomer } from "@/lib/customer/useCustomer";

import styles from "./NavActions.module.css";
import { useShopUi } from "./ShopUi";

export function DepartmentsButton({ className, labelClassName }: { className?: string; labelClassName?: string }) {
  const { open, overlay } = useShopUi();
  return (
    <button type="button" className={className} onClick={() => open("menu")} aria-haspopup="dialog" aria-expanded={overlay === "menu"} aria-label="Bo‘limlar">
      <Menu size={24} strokeWidth={2.2} aria-hidden />
      <span className={labelClassName}>Bo‘limlar</span>
    </button>
  );
}

/** Opens the search screen on phones. The home page has its own field, so it is left out there. */
export function SearchTrigger({ className }: { className?: string }) {
  const pathname = usePathname();
  const { open } = useShopUi();
  if (pathname === "/") return null;
  return (
    <button type="button" className={className} onClick={() => open("search")} aria-label="Qidiruvni ochish" aria-haspopup="dialog">
      <Search size={22} strokeWidth={2.2} aria-hidden />
    </button>
  );
}

export function AccountLink({ className }: { className?: string }) {
  const pathname = usePathname();
  const { customer, ready } = useCustomer();
  const name = ready && customer ? customer.name || customer.customer_name || "" : "";
  return (
    <Link href="/account" className={className} aria-current={pathname.startsWith("/account") ? "page" : undefined} aria-label={name ? `Kabinet: ${name}` : undefined}>
      Kabinet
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
