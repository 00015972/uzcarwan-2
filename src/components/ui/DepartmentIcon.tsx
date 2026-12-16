import type { ReactNode } from "react";

import type { DepartmentId } from "@/lib/materials/departments";

/** The stroke that carries the orange in each icon; the rest is ink. */
const G = "#d9560f";

const PATHS: Record<DepartmentId, ReactNode> = {
  boyoq: (
    <>
      <path d="M5 9h14v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" />
      <ellipse cx="12" cy="9" rx="7" ry="2.4" />
      <path d="M5 9a7 6 0 0 1 14 0" />
      <path stroke={G} d="M9 11.4v4.2M12 11.6v2.4" />
    </>
  ),
  mix: (
    <>
      <path d="M4.5 3h5M7 3v18M6 18l1 3 1-3" />
      <path d="M13.5 3h6L18 6v11l-1.5 4-1.5-4V6z" />
      <path stroke={G} d="m14.5 9 4-1M14.5 12l4-1M14.5 15l4-1" />
    </>
  ),
  asbob: (
    <>
      <path d="M4 6.5C6 4 9 3.5 12 4h5v5h-4.5v12h-3V9C7.5 8 6 7.5 4 8.5z" />
      <path stroke={G} d="M9.5 14h3M9.5 17h3" />
    </>
  ),
  elektr: (
    <>
      <path d="M9 17c0-2.2-3-3.6-3-7.3a6 6 0 0 1 12 0c0 3.7-3 5.1-3 7.3zM9.5 20h5M10.5 22h3" />
      <path stroke={G} d="m12.8 7.5-2.3 3.4h3l-2.1 3.2" />
    </>
  ),
  xojalik: (
    <>
      <circle cx="11" cy="11" r="8" />
      <circle cx="11" cy="11" r="5" />
      <circle stroke={G} cx="11" cy="11" r="2" />
      <path d="M19 11v7.5h2.5M19 18.5h-2" />
    </>
  ),
  disk: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle stroke={G} cx="12" cy="12" r="2.5" />
      <path d="M12 3v3M21 12h-3M12 21v-3M3 12h3" />
    </>
  ),
  malyar: (
    <>
      <rect x="3" y="3" width="15" height="6" rx="1.5" />
      <path d="M18 6h3v5.5h-9V14" />
      <rect stroke={G} x="10.5" y="14" width="3" height="7.5" rx="1" />
    </>
  ),
  plintus: (
    <>
      <path d="M3 3v18h18M7 3v10a4 4 0 0 0 4 4h10" />
      <path stroke={G} d="M12 4v7M16 4v7M20 4v7" />
    </>
  ),
  yelim: (
    <>
      <path d="M8 8h8v13H8zM10.5 8V5h3v3M12 5V2" />
      <path stroke={G} d="M8 12h8M8 16h8" />
    </>
  ),
  payvand: (
    <>
      <path d="M3 7h18v5a9 9 0 0 1-18 0zM6 7a6 5 0 0 1 12 0" />
      <rect stroke={G} x="7" y="10" width="10" height="4" rx="1" />
    </>
  ),
  gips: (
    <>
      <path d="m4 6 12-3v15L4 21zM16 3l4 2v14.5L16 18" />
      <path stroke={G} d="m4 11 12-3M4 16l12-3" />
    </>
  ),
  qorishma: (
    <>
      <path d="M6 3h12l-1 3 2 4v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9l2-4zM7 6h10" />
      <path stroke={G} d="M9 12h6M9 15.5h6" />
    </>
  ),
};

/** A two-tone line drawing of what the department sells. Decorative: the title is always beside it. */
export function DepartmentIcon({ id, size = 28, className }: { id: DepartmentId; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-ink)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flexShrink: 0 }}>
      {PATHS[id]}
    </svg>
  );
}
