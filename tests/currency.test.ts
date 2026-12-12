import assert from "node:assert/strict";
import { test } from "node:test";

import { addLine } from "../src/lib/cart/lines.ts";
import { productOptions } from "../src/lib/materials/options.ts";
import { payPrice, payTotal, usdRate } from "../src/lib/storefront/currency.ts";

import { lak, product, siniy, vn20, vn4 } from "./fixtures.ts";

test("the dollar rate is read off the ERP's dollar prices", () => {
  assert.equal(usdRate([siniy, vn20, vn4]), 12100);
  assert.equal(usdRate([siniy, lak]), null);
  // One rounded price does not outvote the rest.
  const rounded = product({
    id: 1,
    name: "MIX",
    units: [{ ...vn4.units[0], price: 10000, cur_price: 0.83 }],
  });
  assert.equal(usdRate([rounded, vn20, vn4]), 12100);
});

test("the total follows the currency the customer pays in", () => {
  let cart = addLine([], vn20, productOptions(vn20)[0], 2); // $19 = 229 900 so'm each
  cart = addLine(cart, lak, productOptions(lak)[0], 1); // 103 530 so'm
  assert.equal(payTotal(cart, "UZS", 12100), "563 330 so'm");
  assert.equal(payTotal(cart, "USD", 12100), "$46.56");
  assert.equal(payTotal(cart, "MIX", 12100), "$38  +  103 530 so'm");
});

test("only prices the rate was applied to are marked converted", () => {
  const [dollar] = addLine([], vn20, productOptions(vn20)[0], 1);
  const [som] = addLine([], lak, productOptions(lak)[0], 1);
  assert.deepEqual(payPrice(dollar, "UZS", 12100), { currency: "", price: 229900, converted: true });
  assert.deepEqual(payPrice(som, "UZS", 12100), { currency: "", price: 103530, converted: false });
  assert.deepEqual(payPrice(dollar, "USD", 12100), { currency: "USD", price: 19, converted: false });
  assert.deepEqual(payPrice(som, "USD", 12100), { currency: "USD", price: 8.56, converted: true });
  assert.deepEqual(payPrice(som, "MIX", 12100), { currency: "", price: 103530, converted: false });
});
