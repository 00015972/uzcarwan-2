import type { Product } from "../storefront/types";
import { fold } from "../text.ts";

import { placement } from "./departments.ts";
import { colorFromName, isColorWord } from "./paint.ts";

/**
 * Products that are one thing in several sizes. The ERP lists every size as
 * its own product ("Мехмаш саморез кора 3,5х19 20 кг", "... 3,5х30 15 кг"),
 * so a department of 200 rows is really some 60 goods. Names are split into
 * words and sizes; products of one department with the same words become one
 * family, and each member is labelled by what differs.
 */

export interface FamilyMember {
  product: Product;
  /** What sets it apart in its family: "30", "6×60", "Qizil". Empty when alone. */
  label: string;
  /** Set when the members are shades of one paint. */
  hex?: string;
}

export interface Family {
  /** Stable: the first member's id. */
  key: string;
  title: string;
  members: FamilyMember[];
}

interface Token {
  /** As shown: "3,5×30", "20 кг". */
  text: string;
  size: boolean;
  /** A weight in kg or g: in the nail department it is the box, not the size. */
  weight: boolean;
}

const UNIT = "кг|kg|гр|г|gr|g|мм|mm|см|cm|метрли|метр|metr|мт|м|m|лик|литр|летр|л|l|вт|ватт|w|в|v|а|a|шт|sht|дона|пач|кв|т";
const SIZE = new RegExp(String.raw`^#?\d[\d.,/]*(?:[хx×*/-]\d[\d.,/]*)*(?:${UNIT})?\.?$`, "i");
const UNIT_WORD = new RegExp(String.raw`^(?:${UNIT})\.?$`, "i");
const WEIGHT = /\d(?:\s*)(?:кг|kg|гр|г|gr|g)\.?$/i;

/** "10 шт" is how many come in a box, never the size. */
const COUNT = /^\d+\s*шт\.?$/i;

/** "(20кг)", "(100 шт)", "(0159)": box counts and the shop's own codes. */
const NOTE = new RegExp(String.raw`^[#\s]*\d[\d\s.,/*хx×-]*(?:${UNIT})?[\s.]*(?:шт|пач|халта)?\.?$`, "i");

function spell(size: string): string {
  return size
    .replace(/(\d)\s*[хx×*]\s*(?=\d)/gi, "$1×")
    .replace(/(\d)\.(?=\d)/g, "$1,")
    // A dropped decimal point: "2х075" is 0,75 mm², "08 кг" a 0,8 kg tin.
    .replace(/(?<![\d,])0(\d{1,2})(?!\d)/g, "0,$1")
    .replace(/(\d)(кг|kg|гр|мм|см|метр|лик|литр|вт|шт)\.?$/i, "$1 $2");
}

function tokenize(text: string): Token[] {
  const raw = text
    // "2 х 1,5" and "125 *1,6" are one size, "П / п" one word, "55 %" a grade.
    .replace(/(\d)\s*[хx×*]\s*(?=\d)/gi, "$1х")
    .replace(/\s*\/\s*/g, "/")
    .replace(/(\d)\s*%/g, "$1%")
    .split(/\s+/)
    .filter(Boolean);
  const tokens: Token[] = [];
  for (let i = 0; i < raw.length; i++) {
    let word = raw[i];
    if (!SIZE.test(word)) {
      tokens.push({ text: word, size: false, weight: false });
      continue;
    }
    // "20 кг" is one token; "40 л" too, but not "5 магнус".
    if (/\d$/.test(word) && raw[i + 1] && UNIT_WORD.test(raw[i + 1])) word += ` ${raw[++i]}`;
    tokens.push({ text: spell(word), size: true, weight: WEIGHT.test(word) });
  }
  return tokens;
}

interface Parsed {
  product: Product;
  /** The name's words and sizes in order, less what was set aside. */
  tokens: Token[];
  words: string[];
  sizes: string[];
  /** What was set aside: the box weight or count. */
  note: string;
  color: string | null;
  hex?: string;
}

function parse(p: Product): Parsed {
  const { department } = placement(p);
  const notes: string[] = [];
  const open = p.name.replace(/\(([^()]*)\)?/g, (_, inside: string) => {
    if (!NOTE.test(inside.trim())) return ` ${inside} `;
    notes.push(inside.trim());
    return " ";
  });
  let tokens = tokenize(open);
  const setAside = (test: (t: Token) => boolean) => {
    notes.unshift(...tokens.filter(test).map((t) => t.text));
    tokens = tokens.filter((t) => !test(t));
  };
  setAside((t) => COUNT.test(t.text));

  // "Анкер (10х112)", "Бетон (132х7,5) 10кг": the size itself is in the brackets.
  const sized = tokens.some((t) => t.size && !(department === "mix" && t.weight));
  const inside = notes.findIndex((n) => !COUNT.test(n) && (!sized || (department === "mix" && /\d[хx*]\d/i.test(n))) && !(department === "mix" && WEIGHT.test(n)));
  if (inside >= 0) tokens = [...tokens, ...tokenize(notes.splice(inside, 1)[0])];

  if (department === "mix" && tokens.some((t) => t.size && !t.weight)) setAside((t) => t.weight);
  // "Узкабел ПУГНП 2х075 300 м": the spool's length, as "(250м)" on its neighbours. Cable is sold by the metre.
  if (department === "elektr" && tokens.some((t) => t.size && t.text.includes("×"))) setAside((t) => /^\d{2,3} ?(?:м|метр)\.?$/i.test(t.text));

  let color: string | null = null;
  let hex: string | undefined;
  if (department === "boyoq") {
    const found = colorFromName(p.name);
    const rest = tokens.filter((t) => t.size || !isColorWord(t.text));
    if (found && rest.length < tokens.length && rest.some((t) => !t.size)) {
      color = found.label;
      hex = found.hex;
      tokens = rest;
    }
  }
  return {
    product: p,
    tokens,
    words: tokens.filter((t) => !t.size).map((t) => t.text),
    sizes: tokens.filter((t) => t.size).map((t) => t.text),
    note: notes[0] ? spell(notes[0]) : "",
    color,
    hex,
  };
}

/** "3,5×30" without the "3,5×" every member shares: screws are asked for by length. */
function shorten(labels: string[]): { shared: string; labels: string[] } {
  const parts = labels.map((l) => l.split("×"));
  const same = parts.every((x) => x.length > 1 && x[0] === parts[0][0] && !x[0].includes(" "));
  return same ? { shared: parts[0][0], labels: parts.map((x) => x.slice(1).join("×")) } : { shared: "", labels };
}

const numbers = (label: string) => (label.match(/\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));

function bySize(a: FamilyMember, b: FamilyMember): number {
  const x = numbers(a.label);
  const y = numbers(b.label);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return a.label.localeCompare(b.label, "uz");
}

function single(p: Product): Family {
  return { key: String(p.id), title: p.name, members: [{ product: p, label: "" }] };
}

function build(group: Parsed[]): Family[] {
  if (group.length === 1) return [single(group[0].product)];
  const [first] = group;
  if (first.color !== null) {
    const title = first.tokens.map((t) => t.text).join(" ");
    return split(title, group.map((g) => ({ product: g.product, label: g.color!, hex: g.hex })), group);
  }
  // Sizes every member has ("2 тараф" of a tape measure) stay in the title.
  const common = first.sizes.filter((s) => group.every((g) => g.sizes.includes(s)));
  const title = first.tokens.filter((t) => !t.size || common.includes(t.text)).map((t) => t.text).join(" ");
  const own = group.map((g) => g.sizes.filter((s) => !common.includes(s)).join(" "));
  const { shared, labels } = placement(first.product).department === "mix" ? shorten(own) : { shared: "", labels: own };
  return split([title, shared].filter(Boolean).join(" "), group.map((g, i) => ({ product: g.product, label: labels[i] })), group);
}

/** Two members may not read the same: the box tells them apart, or they get rows of their own. */
function split(title: string, members: FamilyMember[], group: Parsed[]): Family[] {
  const count = (label: string, list: FamilyMember[]) => list.filter((m) => m.label === label).length;
  const named = members.map((m, i) => (m.label && count(m.label, members) === 1 ? m : { ...m, label: [m.label, group[i].note].filter(Boolean).join(" · ") }));
  const kept = named.filter((m) => m.label && count(m.label, named) === 1);
  const rest = named.filter((m) => !kept.includes(m));
  if (kept.length < 2) return members.map((m) => single(m.product));
  const sorted = kept.some((m) => m.hex) ? kept : kept.sort(bySize);
  return [{ key: String(sorted[0].product.id), title, members: sorted }, ...rest.map((m) => single(m.product))];
}

/** Families in the order their first member arrives, members smallest first. */
export function groupFamilies(products: Product[]): Family[] {
  const groups = new Map<string, Parsed[]>();
  for (const p of products) {
    const parsed = parse(p);
    const key =
      parsed.sizes.length || parsed.color
        ? [placement(p).department, parsed.words.map(fold).join(" "), parsed.color ? `# ${parsed.sizes.join(" ")}` : ""].join("|")
        : `one|${p.id}`;
    const group = groups.get(key);
    if (group) group.push(parsed);
    else groups.set(key, [parsed]);
  }
  return [...groups.values()].flatMap(build);
}
