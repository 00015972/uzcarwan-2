import { DEPARTMENTS, placement, type Department } from "../materials/departments.ts";
import { colorFromName } from "../materials/paint.ts";
import { fold } from "../text.ts";

import type { Product } from "./types";

/**
 * Catalog search. Names are Cyrillic, with Russian trade words and many
 * spellings; customers mostly type Uzbek Latin. Both sides are `fold`ed, and
 * the words below are looked up under the names the ERP uses for them.
 */
const SYNONYMS: Record<string, string[]> = {
  samorez: ["samorez", "samarez"],
  shurup: ["samorez", "samarez"],
  gvozd: ["mih"],
  gips: ["gips", "sinogipis", "gipis", "forever"],
  gipsokarton: ["gipsokarton", "sinogipis", "forever", "gipis"],
  gipskarton: ["gipsokarton", "sinogipis", "forever", "gipis"],
  gipsakarton: ["gipsokarton", "sinogipis", "forever", "gipis"],
  kabel: ["kabel", "almansur", "vayr", "apunp", "pugnp", "pvs", "apbn"],
  sim: ["sim", "kabel"],
  elektrod: ["elektrod", "elektrot", "elektirod", "eliktirod", "elektord", "arsenal", "monolit"],
  svarka: ["svarka", "elektrod", "elektrot", "elektirod", "eliktirod"],
  yelim: ["kley", "kiley"],
  kley: ["kley", "kiley"],
  kleyi: ["kley", "kiley"],
  plintus: ["plintus", "puluntus", "p/p"],
  linoleum: ["linoleum", "lenolim"],
  oboy: ["oboy", "aboy"],
  gulkogoz: ["aboy"],
  dyubel: ["dubl", "dyubel"],
  lampa: ["lampa", "lampoch", "led", "vatan"],
  chirok: ["lampoch", "led", "panel", "platfon"],
  rozetka: ["rozetka", "riz "],
  vklyuchatel: ["vkl"],
  viklyuchatel: ["vkl"],
  uzaytirgich: ["udinit", "udinet", "udnit", "uzaytirgich"],
  chutka: ["shotka", "chutka"],
  shotka: ["shotka", "chutka"],
  kulkop: ["perchatka"],
  parma: ["sverlo", "bur "],
  udlinitel: ["udinit", "udinet", "udnit", "uzaytirgich"],
  grunt: ["grunt", "gurunt"],
  gruntovka: ["gruntov", "guruntov"],
  shpaklevka: ["shpaklyovka"],
  skotch: ["skoch"],
  silikon: ["silikon", "silikom", "selekom"],
  homut: ["homut", "homit", "styashka"],
  kraska: ["kraska", "emal", "emuls"],
  buyok: ["kraska", "emal", "emuls", "akril"],
  setka: ["setka"],
  tur: ["tur", "setka"],
  ruletka: ["ruletka", "metr "],
  beton: ["beton"],
  sement: ["sement", "rodbon"],
};

/** A dropped decimal point ("2х075") reads as 0,75, like on the size chips. */
const decimals = (text: string) => text.replace(/(?<![\d,])0(\d{1,2})(?!\d)/g, "0,$1").replace(/\s*\/\s*/g, "/");

interface Indexed {
  name: string;
  /** Everything searchable, the name included. */
  all: string;
}

const index = new WeakMap<Product, Indexed>();
const typeLabels = new Map(DEPARTMENTS.flatMap((d) => d.types.map((t) => [`${d.id}/${t.id}`, t.label])));

function indexed(p: Product): Indexed {
  const hit = index.get(p);
  if (hit) return hit;
  const { department, type } = placement(p);
  const name = decimals(fold(p.name));
  const extra = [p.sku, typeLabels.get(`${department}/${type}`), colorFromName(p.name)?.label, p.description, ...(p.variants ?? []).flatMap((v) => [v.name, v.sku])];
  const entry = { name: ` ${name} `, all: ` ${name} ${fold(extra.filter(Boolean).join(" "))} ` };
  index.set(p, entry);
  return entry;
}

/** The spellings to look for, for each word typed. */
function queryWords(query: string): string[][] {
  return decimals(fold(query.replace(/(\d)\s*[xх×*]\s*(?=\d)/gi, "$1x")))
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const stem = word.length >= 5 ? word.replace(/(larni|lari|lar|ni|si|i)$/, "") : word;
      return SYNONYMS[word] ?? SYNONYMS[stem] ?? [...new Set([word, stem])];
    });
}

/** 3: the word starts here, whole; 2: starts here; 1: inside another word; 0: absent. */
function hit(text: string, word: string): number {
  const numeric = /^\d/.test(word);
  let best = 0;
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) {
    const before = text[at - 1] ?? " ";
    const after = text[at + word.length] ?? " ";
    // "30" must not find "130" or "2,30".
    if (numeric && /[\d,]/.test(before)) continue;
    const starts = !/[a-z0-9]/.test(before) || (numeric && /[a-z]/.test(before));
    const whole = numeric ? !/[\d,]/.test(after) : !/[a-z]/.test(after);
    best = Math.max(best, starts ? (whole ? 3 : 2) : 1);
  }
  return best;
}

/** Products that have every word typed, the closest names first. */
export function searchProducts(products: Product[], query: string): Product[] {
  const words = queryWords(query);
  if (!words.length) return products;
  const scored: { p: Product; score: number; at: number }[] = [];
  products.forEach((p, at) => {
    const { name, all } = indexed(p);
    let score = 0;
    for (const spellings of words) {
      const inName = Math.max(...spellings.map((s) => hit(name, s)));
      const found = inName ? inName * 2 : Math.min(1, Math.max(...spellings.map((s) => hit(all, s))));
      if (!found) return;
      score += found;
    }
    // "mix 100" means the nail called just that, before any other kind of nail.
    if (words[0].some((s) => name.startsWith(` ${s}`))) score += 2;
    scored.push({ p, score, at });
  });
  return scored.sort((a, b) => b.score - a.score || a.at - b.at).map((s) => s.p);
}

function bigrams(word: string): Set<string> {
  const pairs = new Set<string>();
  for (let i = 0; i < word.length - 1; i++) pairs.add(word.slice(i, i + 2));
  return pairs;
}

/** How alike two words are spelled, 0 to 1. */
function likeness(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  a.forEach((pair) => b.has(pair) && shared++);
  return a.size + b.size ? (2 * shared) / (a.size + b.size) : 0;
}

const letters = (text: string) => text.split(/[^a-z]+/).filter((w) => w.length > 2).map(bigrams);

/** When nothing matches: the names spelled closest to the query ("germtik"). */
export function searchSuggestions(query: string, all: Product[], limit = 8): Product[] {
  const wanted = letters(fold(query));
  if (!wanted.length) return [];
  return all
    .map((p) => {
      const words = letters(indexed(p).all);
      return { p, score: wanted.reduce((sum, w) => sum + Math.max(0, ...words.map((x) => likeness(w, x))), 0) / wanted.length };
    })
    .filter(({ score }) => score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);
}

/** The department most of the results are in, worth offering as a shortcut. */
export function departmentOf(results: Product[]): Department | null {
  if (results.length < 3) return null;
  const counts = new Map<string, number>();
  for (const p of results) counts.set(placement(p).department, (counts.get(placement(p).department) ?? 0) + 1);
  const [id, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return count / results.length >= 0.6 ? (DEPARTMENTS.find((d) => d.id === id) ?? null) : null;
}
