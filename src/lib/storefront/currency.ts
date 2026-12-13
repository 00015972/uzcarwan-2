/**
 * Money formatting. Every price is shown in its own currency: a USD price
 * shows `$50`, anything else so'm. An empty currency means the store's base
 * currency, which for dukonline tenants is so'm.
 */

import type { Product } from "./types";

/** Space thousands separators, the convention across UZ retail. */
function withThousands(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** `som(50000) -> "50 000 so'm"`. */
export function som(amount: number | null | undefined): string {
  return withThousands(Math.round(Number(amount) || 0).toString()) + " so‘m";
}

/** `money(50, "USD") -> "$50"`, `money(50000, "") -> "50 000 so'm"`. */
export function money(amount: number | null | undefined, currency?: string | null): string {
  if (!currency || currency === "UZS") return som(amount);

  const value = Math.round((Number(amount) || 0) * 100) / 100;
  const [whole, fraction] = Number.isInteger(value)
    ? [value.toString(), ""]
    : value.toFixed(2).split(".");

  const prefix = currency === "USD" ? "$" : `${currency} `;
  return prefix + withThousands(whole) + (fraction ? `.${fraction}` : "");
}

/**
 * The API offers no currency conversion, so totals are summed per currency
 * and shown side by side: `"$52  +  300 000 so'm"`.
 */
export function groupTotal(
  items: { currency?: string; price: number; cur_price?: number | null; qty: number }[],
): string {
  const totals = new Map<string, number>();
  for (const item of items ?? []) {
    const code = item.currency || "";
    totals.set(code, (totals.get(code) ?? 0) + (item.cur_price ?? item.price) * item.qty);
  }
  if (totals.size === 0) return som(0);
  return [...totals.entries()].map(([code, sum]) => money(sum, code)).join("  +  ");
}

/**
 * The currency the customer pays in, chosen at checkout: all in so'm, all in
 * dollars, or each line in its own currency (as priced in the ERP).
 */
export type PayCurrency = "UZS" | "USD" | "MIX";

/**
 * The ERP's dollar rate. The API has no rate field, but every dollar price
 * arrives with its so'm price at that rate (`price` = `cur_price` × rate), so
 * the rate is read off them; the most common one wins should a price have
 * been rounded. Null when nothing is priced in dollars.
 */
export function usdRate(products: Pick<Product, "units" | "variants">[]): number | null {
  return rateOf(products.flatMap((p) => [...(p.units ?? []), ...(p.variants ?? [])]));
}

/** The same rate read off any priced rows, such as cart lines. */
export function rateOf(rows: { currency?: string; price: number; cur_price?: number | null }[]): number | null {
  const counts = new Map<number, number>();
  for (const row of rows) {
    if (row.currency !== "USD" || !row.cur_price || !(row.cur_price > 0) || !(row.price > 0)) continue;
    const rate = Math.round(row.price / row.cur_price);
    counts.set(rate, (counts.get(rate) ?? 0) + 1);
  }
  let best: number | null = null;
  for (const [rate, count] of counts) if (best === null || count > counts.get(best)!) best = rate;
  return best;
}

interface PayLine {
  currency?: string;
  price: number;
  cur_price?: number | null;
  qty: number;
}

/**
 * A line's unit price in the currency it is paid in. So'm is the ERP's own
 * so'm price; dollars for a so'm line are that price over `rate`, to the
 * cent. `converted` marks a price the rate was applied to.
 */
export function payPrice(line: PayLine, mode: PayCurrency, rate: number) {
  const own = line.currency || "";
  if (mode === "MIX") return { currency: own, price: line.cur_price ?? line.price, converted: false };
  if (mode === "UZS") return { currency: "", price: line.price, converted: own !== "" && own !== "UZS" };
  if (own === "USD") return { currency: "USD", price: line.cur_price ?? line.price, converted: false };
  return { currency: "USD", price: Math.round((line.price / rate) * 100) / 100, converted: true };
}

/** What the customer pays in `mode`: `"$95.40"`, `"1 135 260 so'm"` or `"$59  +  433 160 so'm"`. */
export function payTotal(lines: PayLine[], mode: PayCurrency, rate: number): string {
  return groupTotal(
    lines.map((line) => {
      const { currency, price } = payPrice(line, mode, rate);
      return { currency, price, qty: line.qty };
    }),
  );
}

/** A whole number shows as "2", a fraction as "2.5" (at most 2 decimals). */
export function fmtNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return withThousands(String(Math.trunc(rounded))) +
    (Number.isInteger(rounded) ? "" : "." + rounded.toFixed(2).split(".")[1].replace(/0+$/, ""));
}
