"use client";

import { useEffect, useRef } from "react";

import styles from "./NailRail.module.css";

/** One nail, `mm` long at `scale` px per mm; longer nails are thicker, as real ones are. */
function Nail({ mm, scale }: { mm: number; scale: number }) {
  const length = mm * scale;
  const shank = 2.8 + (mm * scale) / 42;
  const head = shank * 3.4;
  const cap = shank * 0.75;
  const x = (head - shank) / 2;
  const point = length - shank * 1.8;
  const n = (v: number) => v.toFixed(1);
  return (
    <svg width={n(head)} height={n(length)} viewBox={`0 0 ${n(head)} ${n(length)}`} fill="currentColor" aria-hidden>
      <rect width={n(head)} height={n(cap)} rx={1} />
      <path d={`M${n(x)} ${n(cap)}h${n(shank)}V${n(point)}L${n(head / 2)} ${n(length)} ${n(x)} ${n(point)}z`} />
    </svg>
  );
}

/** Nails side by side at true relative length: pick the one you need by eye. */
export function NailRail({ sizes, selected, onSelect, scale }: { sizes: number[]; selected: number; onSelect: (index: number) => void; scale: number }) {
  const rail = useRef<HTMLDivElement>(null);

  // On a phone the rail is wider than the card: bring the chosen nail into view without moving the page.
  useEffect(() => {
    const box = rail.current;
    const nail = box?.children[selected] as HTMLElement | undefined;
    if (!box || !nail || box.scrollWidth <= box.clientWidth) return;
    const left = nail.offsetLeft - box.offsetLeft;
    if (left < box.scrollLeft || left + nail.offsetWidth > box.scrollLeft + box.clientWidth) {
      box.scrollLeft = left - (box.clientWidth - nail.offsetWidth) / 2;
    }
  }, [selected]);

  return (
    <div ref={rail} className={styles.rail} role="radiogroup" aria-label="Mix uzunligi, mm">
      {sizes.map((mm, i) => (
        <button key={mm} type="button" role="radio" aria-checked={i === selected} aria-label={`${mm} mm`} className={styles.size} onClick={() => onSelect(i)}>
          <span className={styles.hang} style={{ height: Math.ceil(Math.max(...sizes) * scale) + 4 }}>
            <Nail mm={mm} scale={scale} />
          </span>
          <span className={styles.label}>{mm}</span>
        </button>
      ))}
    </div>
  );
}
