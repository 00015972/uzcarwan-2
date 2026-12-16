"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import styles from "./FooterGate.module.css";

/** Pages that end without the footer: the calculator and the customer's account. */
const WITHOUT_FOOTER = ["/calculator", "/account"];

/**
 * Shows the (server-rendered) footer everywhere else. Where it is left out, a
 * spacer keeps the end of the page clear of the phone tab bar.
 */
export function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hidden = WITHOUT_FOOTER.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  return hidden ? <div className={styles.navSpace} aria-hidden /> : children;
}
