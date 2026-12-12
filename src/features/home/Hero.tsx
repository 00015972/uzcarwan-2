import { ArrowRight, Calculator } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Swatch } from "@/components/ui/Swatch";
import type { PaintColor } from "@/lib/materials/paint";

import { Logo } from "@/components/layout/Logo";

import styles from "./Hero.module.css";

/**
 * The store introduction on sand, in the "Karvon" look: the copy on the
 * left, the big UZCARWAN logo on the right, and the logo's gold dune along
 * the bottom, which runs into the gold paint-type band below. ERP banners are
 * not shown anywhere on this site: the only one was the old Surxon Weber artwork.
 * The figures are the live catalog's.
 */
export function Hero({
  storeName,
  productCount,
  colors,
  packRange,
  dune = true,
}: {
  storeName: string;
  productCount: number;
  colors: PaintColor[];
  /** "0.9–20 kg", or null when no name gives a size. */
  packRange: string | null;
  /** The gold dune runs into the gold paint-type band; leave it out when that band isn't shown. */
  dune?: boolean;
}) {
  return (
    <section className={styles.hero}>
      <Container className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className={styles.mark} aria-hidden />
            {storeName} · bo&apos;yoq va laklar
          </p>
          <h1 className={styles.title}>
            Bo&apos;yoq karvoni <span>uyingiz eshigigacha</span>
          </h1>
          <p className={styles.lead}>
            Ichki devorlar uchun akril emulsiya, metall va yog&apos;och uchun alkid emal, yog&apos;ochni himoya qiluvchi yaxta laki. Narx va qoldiq do&apos;kon
            omboridan olinadi, kerakli miqdorni esa kalkulyator hisoblab beradi.
          </p>
          <div className={styles.actions}>
            <ButtonLink href="/catalog" size="lg" icon={<ArrowRight size={20} aria-hidden />}>
              Katalog
            </ButtonLink>
            <ButtonLink href="/calculator" size="lg" variant="secondary" icon={<Calculator size={20} aria-hidden />}>
              Hisoblash
            </ButtonLink>
          </div>

          <dl className={styles.stats}>
            {productCount > 0 && (
              <div>
                <dt>Mahsulot</dt>
                <dd>{productCount}</dd>
              </div>
            )}
            {packRange && (
              <div>
                <dt>Qadoq</dt>
                <dd>{packRange}</dd>
              </div>
            )}
            {colors.length > 0 && (
              <div>
                <dt>Ranglar</dt>
                <dd className={styles.swatches}>
                  {colors.slice(0, 6).map((c) => (
                    <Link key={c.id} href={`/catalog?color=${c.id}`} title={c.label}>
                      <Swatch hex={c.hex} size={20} />
                      <span className="sr-only">{c.label}</span>
                    </Link>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt>To&apos;lov</dt>
              <dd className={styles.small}>Naqd yoki karta</dd>
            </div>
          </dl>
        </div>

        <div className={styles.art}>
          <Logo height={300} blend priority className={styles.logo} />
        </div>
      </Container>
      {dune && <div className={styles.dune} aria-hidden />}
    </section>
  );
}
