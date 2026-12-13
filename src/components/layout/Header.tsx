import Link from "next/link";

import { Container } from "@/components/ui/Container";

import { CartButton } from "./CartButton";
import styles from "./Header.module.css";
import { Logo } from "./Logo";
import { AccountLink, DepartmentsButton, SearchTrigger } from "./NavActions";
import { SearchBox } from "./SearchBox";

/**
 * Sticky white bar. Desktop: logo, departments, the search field, account and
 * cart. Phones: menu, logo, a search button and the cart; the rest is in the
 * menu.
 */
export function Header({ storeName }: { storeName: string }) {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <DepartmentsButton className={styles.departments} labelClassName={styles.departmentsLabel} />
        <Link href="/" className={styles.brand} aria-label={`${storeName}, bosh sahifa`}>
          <Logo height={60} priority decorative className={styles.logo} />
        </Link>
        <div className={styles.search}>
          <SearchBox />
        </div>
        <nav className={styles.actions} aria-label="Foydalanuvchi">
          <SearchTrigger className={styles.searchButton} />
          <AccountLink className={styles.account} />
          <CartButton className={styles.cart} />
        </nav>
      </Container>
    </header>
  );
}
