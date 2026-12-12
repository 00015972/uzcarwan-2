import { Swatch } from "@/components/ui/Swatch";
import type { SpecRow } from "@/lib/materials/specs";

import styles from "./SpecTable.module.css";

/** A datasheet-style table: label, dotted leader, value. */
export function SpecTable({ rows }: { rows: SpecRow[] }) {
  return (
    <dl className={styles.table}>
      {rows.map((row) => (
        <div key={row.label} className={styles.row}>
          <dt className={styles.label}>{row.label}</dt>
          <dd className={styles.value}>
            <span className={styles.main}>
              {row.swatch && <Swatch hex={row.swatch} size={16} />}
              {row.value}
            </span>
            {row.note && <span className={styles.note}>{row.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
