import type { Product, ProductUnit } from "../src/lib/storefront/types";

function unit(name: string, price: number, extra: Partial<ProductUnit> = {}): ProductUnit {
  return { unit_id: null, unit_name: name, multiplier: 1, is_base: true, price, original_price: null, currency: "", cur_price: price, cur_original_price: null, ...extra };
}

export function product(over: Partial<Product> & Pick<Product, "id" | "name">): Product {
  return {
    sku: `SKU-${over.id}`,
    description: "",
    category_id: null,
    category_name: null,
    category_parent_id: null,
    category_parent_name: null,
    image: "https://example.com/p.webp",
    stock_type: "infinite",
    stock: 0,
    in_stock: true,
    has_variants: false,
    variants: [],
    units: [unit("Dona", 1000)],
    discount_percent: 0,
    product_type: "",
    attributes: {},
    ...over,
  };
}

const usd = (som: number, dollars: number) => unit("Dona", som, { uom_id: 1, currency: "USD", cur_price: dollars });

/* The live Surxon Weber catalog (2026-10-21): names, prices and stock as the ERP sends them. */
export const siniy = product({ id: 22821, name: "WEBER SINIY 0.9KG", units: [unit("Dona", 38080)] });
export const oqSmall = product({ id: 22824, name: "WEBER UNIVERSAL OQ 0.9KG", stock_type: "tracked", in_stock: false, units: [unit("Dona", 38080)] });
export const oqLarge = product({ id: 22825, name: "WEBER UNIVERSAL OQ 2.7KG", stock_type: "tracked", in_stock: false, units: [unit("Dona", 92820)] });
export const vn10 = product({ id: 22826, name: "WEBER VUNUTURINNI 10KG", stock_type: "tracked", in_stock: false, units: [unit("Dona", 117810)] });
export const vn14 = product({ id: 22827, name: "WEBER VUNUTURINNI 14KG", stock_type: "tracked", in_stock: false, units: [unit("Dona", 157080)] });
export const vn20 = product({ id: 22828, name: "WEBER VUNUTURINNI 20KG", units: [usd(229900, 19)] });
export const vn4 = product({ id: 22829, name: "WEBER VUNUTURINNI 4KG", units: [usd(55660, 4.6)] });
export const lak = product({ id: 22830, name: "WEBER YAHTA LAK 2.3KG", units: [unit("Dona", 103530)] });
export const yashilLarge = product({ id: 22831, name: "WEBER YASHIL  2.7KG", units: [unit("Dona", 92820)] });
export const yashilSmall = product({ id: 22832, name: "WEBER YASHIL 09KG", units: [unit("Dona", 38080)] });

export const catalog = [siniy, oqSmall, oqLarge, vn10, vn14, vn20, vn4, lak, yashilLarge, yashilSmall];

/* Shapes the ERP supports but this catalog doesn't use yet. */
export const boxed = product({
  id: 9001,
  name: "WEBER VUNUTURINNI 4KG",
  stock_type: "tracked",
  stock: 20,
  units: [unit("Dona", 55660), unit("Quti", 210000, { unit_id: 77, multiplier: 4, is_base: false })],
});
export const shades = product({
  id: 9002,
  name: "Weber alkid emal 0.9 kg",
  has_variants: true,
  stock_type: "tracked",
  units: [unit("Dona", 38080)],
  variants: [
    { id: 501, name: "Qizil", price: 38080, original_price: null, currency: "", cur_price: 38080, cur_original_price: null, stock: 12, in_stock: true },
    { id: 502, name: "Sariq", price: 38080, original_price: null, currency: "", cur_price: 38080, cur_original_price: null, stock: 0, in_stock: false },
  ],
});
export const byWeight = product({ id: 9003, name: "Akril emulsiya (oq)", units: [unit("Kilogram", 12000)] });
