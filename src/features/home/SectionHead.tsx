import { ArrowRight } from "lucide-react";
import Link from "next/link";

import styles from "./SectionHead.module.css";

/**
 * A numbered section title: an orange square with "01", the title in
 * capitals, a heavy rule to the edge, and an optional "Hammasi" link. `dark`
 * is for the orange band, where the square turns ink.
 */
export function SectionHead({
  number,
  title,
  href,
  linkLabel = "Hammasi",
  dark = false,
  id,
}: {
  number: number;
  title: string;
  href?: string;
  linkLabel?: string;
  dark?: boolean;
  id?: string;
}) {
  return (
    <div className={`${styles.head} ${dark ? styles.dark : ""}`}>
      <span className={styles.number} aria-hidden>
        {String(number).padStart(2, "0")}
      </span>
      <h2 className={styles.title} id={id}>
        {title}
      </h2>
      <span className={styles.rule} aria-hidden />
      {href && (
        <Link href={href} className={styles.link}>
          {linkLabel}
          <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
        </Link>
      )}
    </div>
  );
}
