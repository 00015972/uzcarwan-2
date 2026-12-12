import { ArrowRight } from "lucide-react";
import Link from "next/link";

import styles from "./SectionHeading.module.css";

/**
 * A gold bar with the section number, the title in blue under it, and an
 * optional "Barchasi →" link on the right. `onGold` is for headings that sit
 * on the gold paint-type band.
 */
export function SectionHeading({
  index,
  title,
  href,
  linkLabel = "Barchasi",
  onGold = false,
}: {
  index?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  onGold?: boolean;
}) {
  return (
    <div className={`${styles.heading} ${onGold ? styles.onGold : ""}`}>
      <div className={styles.titleBlock}>
        <span className={styles.mark} aria-hidden>
          <span className={styles.bar} />
          {index && <span className={styles.index}>{index}</span>}
        </span>
        <h2 className={styles.title}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className={styles.link}>
          {linkLabel}
          <ArrowRight size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}
