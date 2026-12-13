import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/ui/Container";

import styles from "./Section.module.css";

/** A home page section: title, an optional line under it, an optional link on the right. */
export function Section({ title, lead, href, linkLabel, children }: { title: string; lead?: string; href?: string; linkLabel?: string; children: ReactNode }) {
  return (
    <Container className={styles.section}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {href && (
          <Link href={href} className={styles.link}>
            {linkLabel}
          </Link>
        )}
      </div>
      {lead && <p className={styles.lead}>{lead}</p>}
      {children}
    </Container>
  );
}
