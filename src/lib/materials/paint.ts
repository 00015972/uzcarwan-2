import type { Product } from "../storefront/types";

import { fold } from "../text.ts";

import { placement } from "./departments.ts";
import { productOptions, type BuyOption } from "./options.ts";
import { unitKind } from "./units.ts";

/**
 * The paint shelf, read from the product rows. The ERP sends no type, colour
 * or pack size for a paint, only a name typed by the shop ("Вебер Кизил
 * 2,7кг", "WEBER YAHTA LAK 2.3KG"), so everything here is parsed from the ERP
 * category (when the shop sets one) and the name. Whatever can't be read is
 * left null rather than guessed.
 */

export type PaintKind = "emulsion" | "enamel" | "varnish";

export interface PaintKindInfo {
  id: PaintKind;
  /** Short name for filters and chips: "Emal". */
  label: string;
  /** Full name for headings: "Alkid emal". */
  title: string;
  /** What it is for, one line. */
  use: string;
  /**
   * Typical consumption for one coat, kg/m². Ranges printed on common
   * Uzbek/Russian labels for the type; the calculator lets the customer
   * enter the figure from the actual tin.
   */
  rate: { min: number; max: number; typical: number };
}

export const PAINT_KINDS: PaintKindInfo[] = [
  {
    id: "emulsion",
    label: "Emulsiya",
    title: "Akril emulsiya",
    use: "Ichki devor va shiftlar uchun suvli bo‘yoq",
    rate: { min: 0.15, max: 0.25, typical: 0.2 },
  },
  {
    id: "enamel",
    label: "Emal",
    title: "Alkid emal",
    use: "Metall, yog‘och va suvoq uchun, ichki va tashqi ishlarga",
    rate: { min: 0.1, max: 0.18, typical: 0.13 },
  },
  {
    id: "varnish",
    label: "Lak",
    title: "Yaxta laki",
    use: "Yog‘ochni namlik va quyoshdan himoya qiladi",
    rate: { min: 0.08, max: 0.12, typical: 0.1 },
  },
];

export function kindInfo(kind: PaintKind | null | undefined): PaintKindInfo | undefined {
  return PAINT_KINDS.find((k) => k.id === kind);
}

export function isPaintKind(value: unknown): value is PaintKind {
  return PAINT_KINDS.some((k) => k.id === value);
}

/* ------------------------------------------------------------------ */
/* Kind                                                                */
/* ------------------------------------------------------------------ */

/**
 * Checked in order: varnish first, so "yaxta laki" is never an enamel, and
 * enamel before emulsion, so "akril emal" is an enamel.
 */
const KIND_PATTERNS: [PaintKind, RegExp][] = [
  ["varnish", /(^| )lak(i)?( |$)|yahta|yahda/],
  ["enamel", /(^| )emal|(^| )pf\W?\d|(^| )115( |$)/],
  ["emulsion", /vunutur|vnutr|ichki|emuls|akril|fasad|naruj/],
];

/** Paint-shelf goods that are not a paint you can plan tins of. */
const NOT_PAINT = /ayrazol|rastvor|rastvarit|razvavit|olif|grunt|gurunt|koler|zamaska|mastika|praymer|prymer|bitum|butum|zolot|numeks|metalik/;

function kindFromText(text: string | null | undefined): PaintKind | null {
  if (!text) return null;
  const folded = fold(text);
  if (NOT_PAINT.test(folded)) return null;
  return KIND_PATTERNS.find(([, pattern]) => pattern.test(folded))?.[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Colour                                                              */
/* ------------------------------------------------------------------ */

export interface PaintColor {
  /** URL value: "yashil". */
  id: string;
  /** "Yashil". */
  label: string;
  hex: string;
}

/** Words for each colour, `fold`ed: Uzbek, Russian and English, with the spellings found in the ERP. */
const COLORS: (PaintColor & { words: string[] })[] = [
  { id: "oq", label: "Oq", hex: "#f6f6f2", words: ["ok", "beliy", "belaya", "vhite"] },
  { id: "qora", label: "Qora", hex: "#1c1d1c", words: ["kora", "cherniy", "chyorniy", "chernaya", "blak"] },
  { id: "kok", label: "Ko‘k", hex: "#1f4f9e", words: ["kuk", "kok", "siniy", "sinyaya", "blue"] },
  { id: "havorang", label: "Havorang", hex: "#7fb8e0", words: ["havorang", "moviy", "goluboy", "golubaya"] },
  { id: "yashil", label: "Yashil", hex: "#1f7a3f", words: ["yashil", "zeleniy", "zelyoniy", "zelenaya", "gren"] },
  { id: "bordo", label: "Bordo", hex: "#6f1a2b", words: ["bordo", "bordoviy", "bordaviy", "vishnya"] },
  { id: "qizil", label: "Qizil", hex: "#c9231f", words: ["kizil", "krasniy", "krasnaya", "red"] },
  { id: "sariq", label: "Sariq", hex: "#f2c21a", words: ["sarik", "jeltiy", "jyoltiy", "jeltaya", "yelov"] },
  { id: "polovoy", label: "Polovoy", hex: "#b0612b", words: ["polovoy", "palavoy"] },
  { id: "shokolad", label: "Shokolad", hex: "#4b2c20", words: ["shokolad", "shokolat", "shakalad"] },
  { id: "jigarrang", label: "Jigarrang", hex: "#6b3f22", words: ["jigarang", "kungir", "korichneviy", "korichnevaya", "brovn"] },
  { id: "antratsit", label: "Antratsit", hex: "#3c4348", words: ["antrasit", "antrosit"] },
  { id: "kulrang", label: "Kulrang", hex: "#9aa0a6", words: ["kulrang", "seriy", "seraya", "grey", "gray"] },
  { id: "bej", label: "Bej", hex: "#d9c4a0", words: ["bej", "bejeviy", "bejevaya", "beige"] },
  { id: "kumush", label: "Kumush", hex: "#b9bdc1", words: ["kumush", "serebristiy", "serebristaya", "serebro", "silver"] },
];

/** Two-word colours, matched on the whole name before single words. */
const PHRASE_COLORS: [RegExp, PaintColor][] = [
  [/tuk sarik|apelsin|oranj|orange|arandjiviy|aranjiviy/, { id: "toq-sariq", label: "To‘q sariq", hex: "#ee7b1b" }],
  [/antrasit/, { id: "antratsit", label: "Antratsit", hex: "#3c4348" }],
];

const bare = ({ id, label, hex }: PaintColor): PaintColor => ({ id, label, hex });

export function colorFromName(name: string): PaintColor | null {
  const text = fold(name);
  for (const [pattern, color] of PHRASE_COLORS) if (pattern.test(text)) return color;
  const words = new Set(text.split(/[^a-z0-9]+/));
  const found = COLORS.find((c) => c.words.some((w) => words.has(w)));
  return found ? bare(found) : null;
}

/** Whether one word of a name is a colour, for telling shades of one paint apart. */
export function isColorWord(word: string): boolean {
  const text = fold(word);
  return COLORS.some((c) => c.words.includes(text)) || PHRASE_COLORS.some(([pattern]) => pattern.test(text));
}

export function colorById(id: string | null | undefined): PaintColor | null {
  if (!id) return null;
  const color = COLORS.find((c) => c.id === id) ?? PHRASE_COLORS.map(([, c]) => c).find((c) => c.id === id);
  return color ? bare(color) : null;
}

/* ------------------------------------------------------------------ */
/* Pack size and series                                                */
/* ------------------------------------------------------------------ */

const PACK = /(\d+(?:[.,]\d+)?)\s*(kg|кг)(?![a-zа-я])/i;

/**
 * Net weight of one tin or bucket from the name: "2.7KG" → 2.7, "20 kg" → 20.
 * A leading zero means a dropped decimal point ("09KG" is a 0.9 kg tin);
 * no pack is ever written that way on purpose.
 */
export function packKgFromName(name: string): number | null {
  const match = PACK.exec(name);
  if (!match) return null;
  let raw = match[1].replace(",", ".");
  if (/^0\d+$/.test(raw)) raw = `0.${raw.slice(1)}`;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** The name without its pack size: "WEBER YASHIL  2.7KG" → "WEBER YASHIL". */
export function seriesName(name: string): string {
  return name
    .replace(new RegExp(PACK.source, "gi"), " ")
    .replace(/[()[\],]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Per product                                                         */
/* ------------------------------------------------------------------ */

export interface PaintInfo {
  kind: PaintKind | null;
  color: PaintColor | null;
  /** Net kg in one base unit, or null when the name doesn't say. */
  packKg: number | null;
  /** The product's line, shared by its pack sizes. */
  series: string;
  seriesKey: string;
}

const cache = new WeakMap<Product, PaintInfo>();

export function paintInfo(p: Product): PaintInfo {
  const hit = cache.get(p);
  if (hit) return hit;
  const color = colorFromName(p.name);
  // A "lak" brush or a "kuk" hose isn't a paint: only the paint shelf has kinds.
  const paint = placement(p).department === "boyoq";
  const kind = !paint
    ? null
    : // An ERP category the shop named ("Emal", "Lak") wins over the product name.
      (kindFromText(p.category_name) ??
      kindFromText(p.category_parent_name) ??
      kindFromText(p.name) ??
      // Weber tins sold by colour with no other word are enamels.
      (color && /^veber|^komf/.test(fold(p.name)) && !NOT_PAINT.test(fold(p.name)) ? "enamel" : null));
  const series = seriesName(p.name);
  const info: PaintInfo = { kind, color, packKg: packKgFromName(p.name), series, seriesKey: series.toLowerCase() };
  cache.set(p, info);
  return info;
}

/**
 * Every pack size of `p`'s line, smallest first, `p` included. Empty when
 * the line has only the one product.
 */
export function packSizes(p: Product, all: Product[]): Product[] {
  const { seriesKey, packKg } = paintInfo(p);
  if (packKg == null) return [];
  const sizes = all.filter((x) => paintInfo(x).seriesKey === seriesKey && paintInfo(x).packKg != null);
  if (sizes.length < 2) return [];
  return sizes.sort((a, b) => paintInfo(a).packKg! - paintInfo(b).packKg!);
}

/** "0.9 kg", "20 kg". */
export function formatKg(kg: number): string {
  return `${Math.round(kg * 100) / 100} kg`;
}

/** "0.9–20 kg" across `products`, "2.3 kg" for one size, null when no name gives one. */
export function packRange(products: Product[]): string | null {
  const sizes = products.map((p) => paintInfo(p).packKg).filter((kg): kg is number => kg != null);
  if (!sizes.length) return null;
  const min = Math.min(...sizes);
  const max = Math.max(...sizes);
  return min === max ? formatKg(min) : `${Math.round(min * 100) / 100}–${formatKg(max)}`;
}

/**
 * How much one pack covers in one coat, from the type's usual consumption:
 * `{ min: 5, max: 9 }` m² for a 0.9 kg tin of enamel.
 */
export function coverage(packKg: number, kind: PaintKind): { min: number; max: number } {
  const { rate } = kindInfo(kind)!;
  return { min: Math.floor(packKg / rate.max), max: Math.floor(packKg / rate.min) };
}

/* ------------------------------------------------------------------ */
/* Choosing tins for an amount                                         */
/* ------------------------------------------------------------------ */

export interface PackPick {
  product: Product;
  option: BuyOption;
  /** In the option's unit. */
  qty: number;
  /** Kilograms this pick holds. */
  kg: number;
}

export interface SeriesPlan {
  series: string;
  color: PaintColor | null;
  picks: PackPick[];
  /** Kilograms of paint in the plan; at least the amount asked for. */
  kg: number;
}

interface Pack {
  product: Product;
  option: BuyOption;
  /** Size in tenths of a kilogram. */
  size: number;
  /** In so'm, to compare packs priced in different currencies. */
  cost: number;
}

/** Above this many tenths of a kg, the cheapest pack per kilo covers the bulk first. */
const DP_LIMIT = 2000;

/**
 * The cheapest mix of `packs` holding at least `target` tenths of a kg; on
 * equal cost, the one with less left over, then fewer tins.
 */
function cheapestMix(packs: Pack[], target: number): Map<Pack, number> {
  const counts = new Map<Pack, number>();
  let rest = target;

  if (rest > DP_LIMIT) {
    const best = [...packs].sort((a, b) => a.cost / a.size - b.cost / b.size || b.size - a.size)[0];
    const bulk = Math.floor((rest - DP_LIMIT) / best.size);
    if (bulk > 0) {
      counts.set(best, bulk);
      rest -= bulk * best.size;
    }
  }

  const limit = rest + Math.max(...packs.map((p) => p.size));
  const cost = new Array<number>(limit + 1).fill(Infinity);
  const tins = new Array<number>(limit + 1).fill(Infinity);
  const last = new Array<number>(limit + 1).fill(-1);
  cost[0] = 0;
  tins[0] = 0;
  for (let w = 1; w <= limit; w++) {
    packs.forEach((pack, i) => {
      if (pack.size > w || cost[w - pack.size] === Infinity) return;
      const c = cost[w - pack.size] + pack.cost;
      const t = tins[w - pack.size] + 1;
      if (c < cost[w] - 1e-9 || (Math.abs(c - cost[w]) <= 1e-9 && t < tins[w])) {
        cost[w] = c;
        tins[w] = t;
        last[w] = i;
      }
    });
  }

  let pick = -1;
  for (let w = Math.max(rest, 0); w <= limit; w++) {
    if (cost[w] === Infinity) continue;
    if (pick < 0 || cost[w] < cost[pick] - 1e-9 || (Math.abs(cost[w] - cost[pick]) <= 1e-9 && tins[w] < tins[pick])) pick = w;
  }
  for (let w = pick; w > 0; w -= packs[last[w]].size) {
    const pack = packs[last[w]];
    counts.set(pack, (counts.get(pack) ?? 0) + 1);
  }
  return counts;
}

/**
 * For each line of `kind` with something in stock, the tins that hold at
 * least `kg` for the least money: 23 kg of emulsion is 20 + 4 kg rather than
 * 2 × 14 kg when that costs less. Lines with one tin size simply round up.
 * A product sold by the kilogram is bought by weight.
 */
export function planPaint(products: Product[], kind: PaintKind, kg: number): SeriesPlan[] {
  if (!(kg > 0)) return [];
  const target = Math.ceil(kg * 10 - 1e-9);
  const lines = new Map<string, { series: string; color: PaintColor | null; packs: Pack[]; byWeight?: Pack }>();

  for (const product of products) {
    const info = paintInfo(product);
    if (info.kind !== kind) continue;
    const option = productOptions(product).find((o) => o.inStock && !o.variantId);
    if (!option) continue;
    const line = lines.get(info.seriesKey) ?? { series: info.series, color: info.color, packs: [] };
    lines.set(info.seriesKey, line);
    if (unitKind(option.unitName) === "kg") {
      line.byWeight = { product, option, size: 1, cost: option.price };
    } else if (info.packKg != null) {
      const size = Math.round(info.packKg * 10 * (option.unitId != null ? option.multiplier : 1));
      if (size > 0) line.packs.push({ product, option, size, cost: option.price > 0 ? option.price : size });
    }
  }

  const plans: SeriesPlan[] = [];
  for (const line of lines.values()) {
    if (line.byWeight) {
      const { product, option } = line.byWeight;
      const qty = target / 10;
      plans.push({ series: line.series, color: line.color, picks: [{ product, option, qty, kg: qty }], kg: qty });
      continue;
    }
    if (!line.packs.length) continue;
    const mix = cheapestMix(line.packs, target);
    const picks = [...mix.entries()]
      .map(([pack, qty]) => ({ product: pack.product, option: pack.option, qty, kg: (pack.size * qty) / 10 }))
      .sort((a, b) => b.kg / b.qty - a.kg / a.qty);
    plans.push({ series: line.series, color: line.color, picks, kg: picks.reduce((sum, p) => sum + p.kg, 0) });
  }
  return plans;
}
