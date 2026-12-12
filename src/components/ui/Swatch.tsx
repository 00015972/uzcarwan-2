import type { CSSProperties } from "react";

import styles from "./Swatch.module.css";

/** A dab of paint colour. Decorative: the colour's name is always written beside it. */
export function Swatch({ hex, size = 14, className }: { hex: string; size?: number; className?: string }) {
  return <span className={`${styles.swatch} ${className ?? ""}`} style={{ "--swatch": hex, "--size": `${size}px` } as CSSProperties} aria-hidden />;
}
