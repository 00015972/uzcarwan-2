import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import type { DepartmentSummary } from "@/lib/storefront/catalog";

import styles from "./Departments.module.css";
import { SectionHead } from "./SectionHead";

/**
 * Every department as a square tile. Desktop: six to a row. Phones: two rows
 * that slide sideways, so twelve take the height of two.
 */
export function Departments({ number, departments }: { number: number; departments: DepartmentSummary[] }) {
  return (
    <Container className={styles.section}>
      <SectionHead number={number} title="Bo‘limlar" href="/catalog" id="departments" />
      <ul className={styles.tiles} aria-labelledby="departments">
        {departments.map((d) => (
          <li key={d.id}>
            <Link href={`/catalog?d=${d.id}`} className={styles.tile}>
              <span className={styles.icon}>
                <DepartmentIcon id={d.id} size={30} />
              </span>
              <span className={styles.title}>{d.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
