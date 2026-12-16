import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { estimatePaint } from "@/lib/materials/calculator";
import { kindInfo, type PaintKind } from "@/lib/materials/paint";
import { fmtNumber } from "@/lib/storefront/currency";

import styles from "./CalcBand.module.css";
import { SectionHead } from "./SectionHead";

/** Three worked examples from the calculator itself, each opening it on that paint. */
const EXAMPLES: { kind: PaintKind; area: number; example: string }[] = [
  { kind: "emulsion", area: 65, example: "4 × 5 m xona, shift bilan" },
  { kind: "enamel", area: 10, example: "Metall darvoza yoki panjara" },
  { kind: "varnish", area: 10, example: "Yog‘och eshik yoki ayvon" },
];

export function CalcBand({ number }: { number: number }) {
  return (
    <section className={styles.band} aria-labelledby="calc-band">
      <Container>
        <SectionHead number={number} title="Qancha bo‘yoq kerak?" href="/calculator" linkLabel="Kalkulyator" id="calc-band" />
        <ul className={styles.cards}>
          {EXAMPLES.map(({ kind, area, example }) => {
            const info = kindInfo(kind)!;
            const { kg } = estimatePaint({ kind, mode: "area", area, coats: "2", rate: info.rate.typical });
            return (
              <li key={kind}>
                <Link href={`/calculator?kind=${kind}`} className={styles.card}>
                  <h3 className={styles.title}>{info.title}</h3>
                  <p className={styles.example}>{example}</p>
                  <p className={styles.input}>
                    {fmtNumber(area)} m², 2 qatlam
                  </p>
                  <p className={styles.result}>
                    ≈ {fmtNumber(Math.round(kg * 10) / 10)} kg
                    <ArrowRight size={20} strokeWidth={2.4} aria-hidden />
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className={styles.note}>10% zaxira bilan, odatdagi sarf bo‘yicha. O‘z o‘lchamingizni kalkulyatorda kiriting.</p>
      </Container>
    </section>
  );
}
