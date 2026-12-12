import Link from "next/link";

import { Container } from "@/components/ui/Container";

import { CartButton } from "./CartButton";
import styles from "./Header.module.css";
import { Logo } from "./Logo";
import { AccountLink, CalculatorLink, CatalogButton, SearchTrigger } from "./NavActions";
import { SearchBox } from "./SearchBox";

/** Sticky white header over a gold rule: logo, catalog, search and actions. */
export function Header({ storeName }: { storeName: string }) {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${storeName}, bosh sahifa`}>
          <Logo height={56} priority decorative className={styles.logo} />
        </Link>

        <CatalogButton className={styles.catalog} />

        <div className={styles.search}>
          <SearchBox />
        </div>

        <nav className={styles.actions} aria-label="Foydalanuvchi">
          <SearchTrigger className={styles.mobileOnly} />
          <CalculatorLink className={`${styles.action} ${styles.desktopOnly}`} labelClassName={styles.actionLabel} />
          <AccountLink className={`${styles.action} ${styles.desktopOnly}`} labelClassName={styles.actionLabel} />
          <CartButton className={styles.action} labelClassName={styles.actionLabel} />
        </nav>
      </Container>
    </header>
  );
}
