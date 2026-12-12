import { fmtNumber } from "../storefront/currency.ts";

import { isPaintKind, kindInfo, PAINT_KINDS, type PaintKind } from "./paint.ts";

/**
 * The paint calculator, declared as data: the fields to ask for and a pure
 * `estimatePaint`. The form renders the fields; the result page matches the
 * kilograms to tins in the catalog. Every rate is a typical figure for the
 * type, so the result is an estimate and the page says so.
 */

export type FieldValues = Record<string, number | string>;

interface FieldBase {
  id: string;
  label: string;
  hint?: string | ((values: FieldValues) => string);
  /** Shown only when this returns true. */
  when?: (values: FieldValues) => boolean;
}

export interface NumberField extends FieldBase {
  kind: "number";
  unit: string;
  default: number;
  /**
   * A default that follows the choices (the rate of the chosen paint). The
   * user's own figure is dropped when a choice changes, so this applies again.
   */
  auto?: (values: FieldValues) => number;
  max?: number;
}

export interface ChoiceField extends FieldBase {
  kind: "choice";
  options: { value: string; label: string }[];
  default: string;
}

export type Field = NumberField | ChoiceField;

export interface PaintEstimate {
  kind: PaintKind;
  /** Square metres to cover, once. */
  area: number;
  /** Kilograms of paint, reserve included. */
  kg: number;
  /** Figures worth showing beside the result. */
  info: { label: string; value: string }[];
}

/** Extra on top of the computed amount, for edges, absorbent spots and touch-ups. */
export const RESERVE = 0.1;

const num = (values: FieldValues, id: string) => {
  const n = Number(values[id]);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const str = (values: FieldValues, id: string) => String(values[id] ?? "");
const m2 = (n: number) => `${fmtNumber(Math.round(n * 100) / 100)} m²`;

const kindOf = (values: FieldValues): PaintKind => {
  const kind = str(values, "kind");
  return isPaintKind(kind) ? kind : "emulsion";
};

/** Room walls are worked out from the room's size; enamel and varnish go on a measured area. */
const byRoom = (values: FieldValues) => kindOf(values) === "emulsion" && str(values, "mode") === "room";

export const PAINT_FIELDS: Field[] = [
  {
    kind: "choice",
    id: "kind",
    label: "Nima bilan bo'yaysiz",
    default: "emulsion",
    options: PAINT_KINDS.map((k) => ({ value: k.id, label: k.label })),
    hint: (values) => kindInfo(kindOf(values))!.use,
  },
  {
    kind: "choice",
    id: "mode",
    label: "O'lcham",
    default: "room",
    options: [
      { value: "room", label: "Xona o'lchami" },
      { value: "area", label: "Tayyor maydon" },
    ],
    when: (values) => kindOf(values) === "emulsion",
  },
  { kind: "number", id: "length", label: "Xona uzunligi", unit: "m", default: 5, when: byRoom },
  { kind: "number", id: "width", label: "Xona eni", unit: "m", default: 4, when: byRoom },
  { kind: "number", id: "height", label: "Shift balandligi", unit: "m", default: 2.7, when: byRoom },
  {
    kind: "number",
    id: "openings",
    label: "Eshik va derazalar",
    unit: "m²",
    default: 4,
    hint: "Bo'yalmaydigan joy. Eshik ≈ 1.6 m², deraza ≈ 1.8 m²",
    when: byRoom,
  },
  {
    kind: "choice",
    id: "ceiling",
    label: "Shift ham bo'yaladimi",
    default: "yes",
    options: [
      { value: "yes", label: "Ha" },
      { value: "no", label: "Yo'q" },
    ],
    when: byRoom,
  },
  {
    kind: "number",
    id: "area",
    label: "Bo'yaladigan maydon",
    unit: "m²",
    default: 10,
    hint: (values) =>
      kindOf(values) === "emulsion"
        ? "Devor va shiftning umumiy maydoni"
        : "Masalan: eshik ikki tomoni ≈ 3.6 m², darvoza 3 × 2 m ikki tomoni = 12 m²",
    when: (values) => !byRoom(values),
  },
  {
    kind: "choice",
    id: "coats",
    label: "Qatlamlar",
    default: "2",
    options: [
      { value: "1", label: "1 qatlam" },
      { value: "2", label: "2 qatlam" },
      { value: "3", label: "3 qatlam" },
    ],
  },
  {
    kind: "number",
    id: "rate",
    label: "Sarf, bir qatlamga",
    unit: "kg/m²",
    default: 0.2,
    max: 2,
    auto: (values) => kindInfo(kindOf(values))!.rate.typical,
    hint: (values) => {
      const { rate } = kindInfo(kindOf(values))!;
      return `Odatda ${fmtNumber(rate.min)}–${fmtNumber(rate.max)} kg/m². Bankadagi yorliqda aniq sarf yozilgan`;
    },
  },
];

export function defaultValues(fields: Field[] = PAINT_FIELDS): FieldValues {
  const values: FieldValues = Object.fromEntries(fields.map((f) => [f.id, f.default]));
  for (const f of fields) if (f.kind === "number" && f.auto) values[f.id] = f.auto(values);
  return values;
}

/** The area to paint, once: room walls less openings, plus the ceiling if asked. */
export function paintArea(values: FieldValues): number {
  if (!byRoom(values)) return num(values, "area");
  const length = num(values, "length");
  const width = num(values, "width");
  const walls = Math.max(0, 2 * (length + width) * num(values, "height") - num(values, "openings"));
  return walls + (str(values, "ceiling") === "no" ? 0 : length * width);
}

export function estimatePaint(values: FieldValues): PaintEstimate {
  const kind = kindOf(values);
  const area = paintArea(values);
  const coats = Number(str(values, "coats")) || 2;
  const kg = area * coats * num(values, "rate") * (1 + RESERVE);
  const info = [{ label: "Bo'yaladigan maydon", value: m2(area) }];
  if (byRoom(values)) {
    const length = num(values, "length");
    const width = num(values, "width");
    info.push({ label: "Pol maydoni", value: m2(length * width) });
  }
  info.push({ label: "Qatlamlar", value: `${coats} ta` });
  return { kind, area, kg, info };
}
