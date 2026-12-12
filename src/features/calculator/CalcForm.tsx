"use client";

import { RotateCcw } from "lucide-react";
import { useId } from "react";

import type { Field, FieldValues } from "@/lib/materials/calculator";
import { isPaintKind } from "@/lib/materials/paint";

import styles from "./CalcForm.module.css";
import { KIND_ICONS } from "./icons";

/** The calculator's inputs, rendered from its field list. */
export function CalcForm({
  fields,
  drafts,
  values,
  onChange,
  onReset,
}: {
  fields: Field[];
  drafts: Record<string, string>;
  values: FieldValues;
  onChange: (id: string, value: string) => void;
  onReset: () => void;
}) {
  const formId = useId();
  const kind = isPaintKind(values.kind) ? values.kind : "emulsion";
  const Icon = KIND_ICONS[kind];

  return (
    <section className={styles.card} aria-labelledby={`${formId}-title`}>
      <header className={styles.head}>
        <span className={styles.icon}>
          <Icon size={26} aria-hidden />
        </span>
        <div>
          <h2 id={`${formId}-title`} className={styles.title}>
            Bo&apos;yoq kalkulyatori
          </h2>
          <p className={styles.summary}>Maydon, qatlam va sarfdan kerakli kilogramm</p>
        </div>
      </header>

      <div className={styles.fields}>
        {fields.map((field) => {
          if (field.when && !field.when(values)) return null;
          const id = `${formId}-${field.id}`;
          const hint = typeof field.hint === "function" ? field.hint(values) : field.hint;
          if (field.kind === "choice") {
            return (
              <fieldset key={field.id} className={`${styles.field} ${styles.wide}`}>
                <legend className={styles.label}>{field.label}</legend>
                <div className={styles.choices} role="radiogroup">
                  {field.options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={String(values[field.id]) === option.value}
                      className={styles.choice}
                      onClick={() => onChange(field.id, option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {hint && <p className={styles.hint}>{hint}</p>}
              </fieldset>
            );
          }
          return (
            <div key={field.id} className={styles.field}>
              <label htmlFor={id} className={styles.label}>
                {field.label}
              </label>
              <div className={styles.inputWrap}>
                <input
                  id={id}
                  className={styles.input}
                  inputMode="decimal"
                  autoComplete="off"
                  value={drafts[field.id] ?? String(values[field.id])}
                  onChange={(event) => onChange(field.id, event.target.value)}
                  onFocus={(event) => event.currentTarget.select()}
                  aria-describedby={hint ? `${id}-hint` : undefined}
                />
                <span className={styles.unit}>{field.unit}</span>
              </div>
              {hint && (
                <p id={`${id}-hint`} className={styles.hint}>
                  {hint}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <button type="button" className={styles.reset} onClick={onReset}>
        <RotateCcw size={14} aria-hidden />
        Boshlang‘ich qiymatlar
      </button>
    </section>
  );
}
