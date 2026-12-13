import Link from "next/link";

import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { fmtNumber } from "@/lib/storefront/currency";

import styles from "./Hero.module.css";
import { HeroSearch } from "./HeroSearch";

/** What people ask for most, as one-tap searches. */
const ASKED = ["Gipsokarton", "Samorez", "Kafel kley", "Kabel", "Pena", "Elektrod"];

/**
 * The store introduction on sand, in the "Karvon" look: copy on the left,
 * the big UZCARWAN logo on the right, and the logo's gold dune along the
 * bottom, which runs into the gold department band. On phones the header
 * already shows the logo, and the search field takes its place.
 */
export function Hero({ total, dune }: { total: number; dune: boolean }) {
  return (
    <section className={styles.hero}>
      <Container className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.title}>
            Qurilish mollari karvoni <span>uyingiz eshigigacha</span>
          </h1>
          {total > 0 && <p className={styles.lead}>Mixdan gipsokartongacha, bo‘yoqdan kabelgacha: {fmtNumber(total)} xil mahsulot.</p>}
          <HeroSearch className={styles.search} />
          <ul className={styles.asked}>
            {ASKED.map((word) => (
              <li key={word}>
                <Link href={`/catalog?q=${encodeURIComponent(word.toLowerCase())}`}>{word}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.art}>
          <Logo height={230} blend priority className={styles.logo} />
        </div>
      </Container>
      {dune && <div className={styles.dune} aria-hidden />}
    </section>
  );
}
