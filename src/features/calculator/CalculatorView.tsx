"use client";

import { useState } from "react";

import { estimatePaint, PAINT_FIELDS, type Field, type FieldValues } from "@/lib/materials/calculator";
import type { PaintKind } from "@/lib/materials/paint";
import type { Product } from "@/lib/storefront/types";

import { CalcForm } from "./CalcForm";
import { CalcResult } from "./CalcResult";
import styles from "./CalculatorView.module.css";

/** What the inputs hold: typed text for numbers ("2,5"), values for choices. */
type Drafts = Record<string, string>;

/**
 * Typed text to numbers; anything unreadable counts as zero. Choices are read
 * first, so a number field with an `auto` default can follow them.
 */
function toValues(fields: Field[], drafts: Drafts): FieldValues {
  const values: FieldValues = {};
  for (const field of fields) if (field.kind === "choice") values[field.id] = drafts[field.id] ?? field.default;
  for (const field of fields) {
    if (field.kind !== "number") continue;
    const fallback = field.auto ? field.auto(values) : field.default;
    const raw = drafts[field.id] ?? String(fallback);
    const n = Number(raw.replace(",", ".").replace(/\s+/g, ""));
    values[field.id] = Number.isFinite(n) && n > 0 ? Math.min(n, field.max ?? 100_000) : 0;
  }
  return values;
}

/**
 * The paint calculator. The chosen type is kept in the URL
 * (`/calculator?kind=enamel`) so product pages can link straight to it.
 */
export function CalculatorView({ initialKind, products }: { initialKind: PaintKind; products: Product[] }) {
  const [drafts, setDrafts] = useState<Drafts>({ kind: initialKind });
  const values = toValues(PAINT_FIELDS, drafts);
  const estimate = estimatePaint(values);

  const change = (id: string, value: string) => {
    const field = PAINT_FIELDS.find((f) => f.id === id);
    setDrafts((old) => {
      const next = { ...old, [id]: value };
      // A new choice brings its own typical figures back.
      if (field?.kind === "choice") for (const f of PAINT_FIELDS) if (f.kind === "number" && f.auto) delete next[f.id];
      return next;
    });
    if (id === "kind") window.history.replaceState(null, "", `?kind=${value}`);
  };

  return (
    <div className={styles.work}>
      <CalcForm
        fields={PAINT_FIELDS}
        drafts={drafts}
        values={values}
        onChange={change}
        onReset={() => setDrafts({ kind: String(values.kind) })}
      />
      <CalcResult estimate={estimate} products={products} />
    </div>
  );
}
