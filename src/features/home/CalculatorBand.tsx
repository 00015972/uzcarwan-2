import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { KIND_ICONS } from "@/features/calculator/icons";
import { defaultValues, estimatePaint } from "@/lib/materials/calculator";
import type { PaintKindInfo } from "@/lib/materials/paint";
import { fmtNumber } from "@/lib/storefront/currency";

import styles from "./CalculatorBand.module.css";
import { SectionHeading } from "./SectionHeading";

/** The calculator's own defaults for `kind`, worked out, as an example line. */
function example(kind: PaintKindInfo): string {
  const { area, kg } = estimatePaint({ ...defaultValues(), kind: kind.id, rate: kind.rate.typical });
  return `${fmtNumber(Math.round(area))} m², 2 qatlam ≈ ${fmtNumber(Math.ceil(kg))} kg`;
}

/** The paint calculator, one click from the home page, opened on the chosen type. */
export function CalculatorBand({ index, kinds }: { index: string; kinds: PaintKindInfo[] }) {
  return (
    <Container className={styles.section}>
      <section className={styles.band}>
        <SectionHeading index={index} title="Qancha bo'yoq kerak?" href="/calculator" linkLabel="Kalkulyator" />
        <p className={styles.lead}>
          Xona o&apos;lchamini yoki bo&apos;yaladigan maydonni kiriting: kalkulyator kerakli kilogrammni hisoblaydi va eng arzon chiqadigan bankalar
          to&apos;plamini savatga qo&apos;shishni taklif qiladi.
        </p>
        <ul className={styles.grid}>
          {kinds.map((kind) => {
            const Icon = KIND_ICONS[kind.id];
            return (
              <li key={kind.id}>
                <Link href={`/calculator?kind=${kind.id}`} className={styles.card}>
                  <Icon size={28} aria-hidden className={styles.icon} />
                  <span className={styles.title}>{kind.title}</span>
                  <span className={styles.summary}>{kind.use}</span>
                  <span className={styles.example}>{example(kind)}</span>
                  <ArrowRight size={18} aria-hidden className={styles.arrow} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </Container>
  );
}
