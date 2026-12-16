import Link from "next/link";

import { Container } from "@/components/ui/Container";

import { CartButton } from "./CartButton";
import styles from "./Header.module.css";
import { Logo } from "./Logo";
import { AccountLink, CalculatorLink, DepartmentsButton, SearchTrigger } from "./NavActions";
import { SearchBox } from "./SearchBox";

/**
 * White bar with a thick orange edge. Desktop: logo, the orange "Katalog"
 * button, the search field, then calculator, account and cart. Phones: the
 * logo and the search field on one line; the rest is in the bottom tab bar.
 */
export function Header({ storeName }: { storeName: string }) {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${storeName}, bosh sahifa`}>
          <Logo height={56} priority decorative className={styles.logo} />
        </Link>
        <DepartmentsButton className={styles.katalog} />
        <div className={styles.search}>
          <SearchBox />
        </div>
        <SearchTrigger className={styles.searchButton} />
        <nav className={styles.actions} aria-label="Foydalanuvchi">
          <CalculatorLink className={styles.action} />
          <AccountLink className={styles.action} />
          <CartButton className={styles.action} />
        </nav>
      </Container>
    </header>
  );
}
