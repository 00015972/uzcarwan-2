import { fmtNumber } from "../storefront/currency.ts";
import type { Product } from "../storefront/types";

import { departmentById, placement } from "./departments.ts";
import { productOptions, type BuyOption } from "./options.ts";
import { coverage, formatKg, kindInfo, paintInfo } from "./paint.ts";

export interface SpecRow {
  label: string;
  value: string;
  /** Small print under the value, e.g. where an estimate comes from. */
  note?: string;
  /** A colour swatch shown before the value. */
  swatch?: string;
}

function attributeLabel(key: string): string {
  const text = key.replace(/[_-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The spec-sheet rows for one option of a product: what the ERP says plus
 * what can be read reliably from the name. A row is left out when its value
 * is unknown; the one estimate (coverage) says so.
 */
export function productSpecs(p: Product, option: BuyOption): SpecRow[] {
  const rows: SpecRow[] = [];
  const { kind, color, packKg } = paintInfo(p);
  const type = kindInfo(kind);

  const { department, type: typeId, brand } = placement(p);
  const shelf = departmentById(department)!;
  const typeLabel = type?.title ?? shelf.types.find((t) => t.id === typeId)?.label;

  rows.push({ label: "Bo‘lim", value: shelf.title });
  if (typeLabel) rows.push({ label: "Turi", value: typeLabel });
  if (brand) rows.push({ label: "Brend", value: brand });
  if (color && department === "boyoq") rows.push({ label: "Rangi", value: color.label, swatch: color.hex });
  if (packKg && department === "boyoq") rows.push({ label: "Qadoq", value: formatKg(packKg) });

  const options = productOptions(p);
  const units = [...new Map(options.filter((o) => !o.variantId).map((o) => [o.key, o])).values()];
  rows.push({
    label: "Sotiladi",
    value: units.length > 1
      ? units.map((u) => (u.multiplier !== 1 ? `${u.unitName} (${fmtNumber(u.multiplier)} ${units[0].unit})` : u.unitName)).join(", ")
      : option.unitName,
  });

  if (type && packKg) {
    const { min, max } = coverage(packKg, type.id);
    if (max > 0) {
      rows.push({
        label: "Yetadi",
        value: `${min === max ? fmtNumber(max) : `${fmtNumber(min)}–${fmtNumber(max)}`} m², bir qatlam`,
        note: `Taxminiy: ${type.label.toLowerCase()} uchun odatiy sarf ${fmtNumber(type.rate.min)}–${fmtNumber(type.rate.max)} kg/m²`,
      });
    }
  }

  for (const [key, value] of Object.entries(p.attributes ?? {})) {
    if (value == null || value === "") continue;
    rows.push({ label: attributeLabel(key), value: String(value) });
  }
  return rows;
}
