import type { Product } from "../storefront/types";
import { fold } from "../text.ts";

import { placement, type DepartmentId } from "./departments.ts";
import { groupFamilies } from "./families.ts";
import { isOutOfStock } from "./options.ts";
import { colorFromName, packKgFromName, type PaintColor } from "./paint.ts";

/**
 * The home page's picks, found in the live catalog by name. Anything the shop
 * stops selling drops out by itself, and a block with too little left is
 * null, so the page leaves it out.
 */

export interface NailSize {
  product: Product;
  mm: number;
}

/** "Мих 20" ... "Мих 200": loose nails by length. */
export function nailSizes(products: Product[]): NailSize[] | null {
  const sizes = new Map<number, NailSize>();
  for (const product of products) {
    const mm = Number(/^mih (\d{2,3})(?= |$|\()/.exec(fold(product.name))?.[1]);
    if (!mm) continue;
    const held = sizes.get(mm);
    // Two products of one length: the one that can be bought, else the one by the kilo.
    const better = !held || (isOutOfStock(held.product) && !isOutOfStock(product)) || (isOutOfStock(held.product) === isOutOfStock(product) && byWeight(product) && !byWeight(held.product));
    if (better) sizes.set(mm, { product, mm });
  }
  return sizes.size >= 4 ? [...sizes.values()].sort((a, b) => a.mm - b.mm) : null;
}

const byWeight = (p: Product) => /^(kg|kilogram)/i.test(p.units?.[0]?.unit_name ?? "");

export interface CableSize {
  product: Product;
  cores: number;
  /** Cross-section of one core, mm². */
  area: number;
  label: string;
}

export interface CableGroup {
  /** As the ERP spells it: "ПУГНП". */
  grade: string;
  /** П is copper, АП aluminium. */
  metal: "copper" | "aluminium";
  sizes: CableSize[];
}

/** Uzkabel by cross-section, one group per grade. */
export function cableGroups(products: Product[]): CableGroup[] | null {
  const groups = new Map<string, CableGroup>();
  for (const product of products) {
    const match = /^uzkabel ([a-z]+) (\d)h(\d+(?:,\d+)?)/.exec(fold(product.name));
    if (!match) continue;
    const [, key, cores, raw] = match;
    const area = Number(/^0\d+$/.test(raw) ? `0.${raw.slice(1)}` : raw.replace(",", "."));
    const group: CableGroup = groups.get(key) ?? { grade: product.name.trim().split(/\s+/)[1].toUpperCase(), metal: key.startsWith("a") ? "aluminium" : "copper", sizes: [] };
    group.sizes.push({ product, cores: Number(cores), area, label: `${cores}×${String(area).replace(".", ",")}` });
    groups.set(key, group);
  }
  const list = [...groups.values()].filter((g) => g.sizes.length > 1);
  for (const g of list) g.sizes = g.sizes.sort((a, b) => a.area - b.area).slice(0, 4);
  return list.length ? list.sort((a, b) => a.sizes[0].area - b.sizes[0].area).slice(0, 2) : null;
}

export interface Shade {
  product: Product;
  color: PaintColor;
}

/** Weber enamel tins of 2.7 kg, one per colour, light to dark as on a fan deck. */
export function enamelShades(products: Product[]): Shade[] | null {
  const order = ["oq", "sariq", "polovoy", "qizil", "bordo", "shokolad", "yashil", "havorang", "kok", "kulrang", "antratsit", "qora"];
  const shades = new Map<string, Shade>();
  for (const product of products) {
    if (!/^veber /.test(fold(product.name)) || packKgFromName(product.name) !== 2.7) continue;
    const color = colorFromName(product.name);
    if (color && !shades.has(color.id)) shades.set(color.id, { product, color });
  }
  const rank = (s: Shade) => (order.indexOf(s.color.id) + 1 || order.length + 1);
  return shades.size >= 4 ? [...shades.values()].sort((a, b) => rank(a) - rank(b)) : null;
}

const LISTS: { department: DepartmentId; wanted: RegExp[] }[] = [
  { department: "qorishma", wanted: [/kafel kley 25/, /rodbon 25/, /gidro stop 5/, /^fuga ok/, /memor fas 10/] },
  { department: "gips", wanted: [/sinogipis 12,5/, /sinogipis yashil 12,5/, /bazalt 50/, /polizol 3/, /serpiyanka 45h5/] },
  { department: "asbob", wanted: [/bolga afiks 1500/, /ara afiks yogoch 400/, /urvin dosol 80/, /metr magnus 5/, /molotok/] },
];

/** Three short shelves for a renovation, topped up from the department when a pick is gone. */
export function renovationLists(products: Product[], size = 5): { department: DepartmentId; products: Product[] }[] {
  return LISTS.flatMap(({ department, wanted }) => {
    const shelf = products.filter((p) => placement(p).department === department).sort((a, b) => Number(isOutOfStock(a)) - Number(isOutOfStock(b)));
    const picked: Product[] = [];
    for (const pattern of wanted) {
      const found = shelf.find((p) => pattern.test(fold(p.name)) && !picked.includes(p));
      if (found) picked.push(found);
    }
    for (const family of groupFamilies(shelf)) {
      if (picked.length >= size) break;
      if (!family.members.some((m) => picked.includes(m.product))) picked.push(family.members[0].product);
    }
    return picked.length >= 3 ? [{ department, products: picked.slice(0, size) }] : [];
  });
}
