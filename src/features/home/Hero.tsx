import { ArrowRight } from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/config/store";

import styles from "./Hero.module.css";

/**
 * The store introduction on white: the headline, two buttons, and the
 * UZCARWAN 2 banner on the right (on top on phones). Under it, a strip of
 * four short facts.
 */
export function Hero({ departments }: { departments: number }) {
  const facts = [
    ...(departments > 0 ? [{ label: "Bo‘limlar", value: `${departments} ta` }] : []),
    { label: "Narxlar", value: "So‘mda" },
    { label: "Yetkazish", value: "Manzilgacha" },
    { label: "To‘lov", value: "Naqd yoki karta" },
  ];

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Container className={styles.inner}>
        <div className={styles.banner}>
          <Logo height={300} priority className={styles.logo} />
        </div>
        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span className={styles.bar} aria-hidden />
            {BRAND.name} · qurilish va xo‘jalik mollari
          </p>
          <h1 className={styles.title} id="hero-title">
            Barcha qurilish va xo‘jalik mollari <span>bir joyda</span>
          </h1>
          <p className={styles.lead}>
            Mixdan gipsokartongacha, kabeldan bo‘yoqqacha. Narx va qoldiq do‘kon omboridan olinadi, buyurtma uyingizgacha keladi.
          </p>
          <div className={styles.buttons}>
            <ButtonLink href="/catalog" size="lg" className={styles.button}>
              Katalog
              <ArrowRight size={20} strokeWidth={2.4} aria-hidden />
            </ButtonLink>
            <ButtonLink href="/calculator" size="lg" variant="secondary" className={styles.button}>
              Hisoblash
            </ButtonLink>
          </div>
        </div>
      </Container>
      <div className={styles.strip}>
        <Container>
          <dl className={styles.facts} style={{ "--facts": facts.length } as React.CSSProperties}>
            {facts.map((f) => (
              <div key={f.label} className={styles.fact}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
    </section>
  );
}
