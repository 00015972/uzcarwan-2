import type { Product } from "../storefront/types";
import { fold } from "../text.ts";

import { placement, type DepartmentId } from "./departments.ts";
import type { Family } from "./families.ts";
import { productOptions, type BuyOption } from "./options.ts";

/**
 * A catalog row as client components get it: only what is shown and what the
 * cart needs, so a page of rows stays small.
 */
export interface RowItem {
  id: number;
  name: string;
  /** The size or shade chip; empty for a product on its own. */
  label: string;
  hex?: string;
  sku: string;
  image: string;
  options: BuyOption[];
}

export interface Row {
  key: string;
  title: string;
  department: DepartmentId;
  items: RowItem[];
  /** Lengths in mm when this is the loose-nail row, which is drawn to scale. */
  nails?: number[];
}

export function rowItem(product: Product, label = "", hex?: string): RowItem {
  return { id: product.id, name: product.name, label, ...(hex ? { hex } : {}), sku: product.sku, image: product.image, options: productOptions(product) };
}

export function toRow(family: Family): Row {
  const items = family.members.map((m) => rowItem(m.product, m.label, m.hex));
  const lengths = fold(family.title) === "mih" ? items.map((i) => Number(i.label)) : [];
  return {
    key: family.key,
    title: family.title,
    department: placement(family.members[0].product).department,
    items,
    ...(lengths.length > 3 && lengths.every((mm) => mm > 0) ? { nails: lengths } : {}),
  };
}

export const inStock = (item: RowItem) => item.options.some((o) => o.inStock);
