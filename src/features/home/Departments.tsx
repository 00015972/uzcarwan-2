import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import type { DepartmentSummary } from "@/lib/storefront/catalog";

import styles from "./Departments.module.css";

/**
 * Every department on the gold band under the hero. On phones the tiles are
 * two rows that slide sideways, so twelve of them take the height of two.
 */
export function Departments({ departments }: { departments: DepartmentSummary[] }) {
  return (
    <section className={styles.band} aria-label="Bo‘limlar">
      <Container className={styles.container}>
        <ul className={styles.tiles}>
          {departments.map((d) => (
            <li key={d.id}>
              <Link href={`/catalog?d=${d.id}`} className={styles.tile}>
                <span className={styles.icon}>
                  <DepartmentIcon id={d.id} size={40} />
                </span>
                <span className={styles.text}>
                  <span className={styles.title}>{d.title}</span>
                  <span className={styles.examples}>{d.examples}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
