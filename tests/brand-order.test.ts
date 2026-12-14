import assert from "node:assert/strict";
import { test } from "node:test";

import { brandOrder } from "../src/lib/storefront/brand-order.ts";

test("the same brands in any order give one list", () => {
  const expected = brandOrder(["Анте", "Магнус", "Веста"]);
  assert.deepEqual(brandOrder(["Веста", "Анте", "Магнус"]), expected);
  assert.deepEqual(brandOrder(["Магнус", " Веста", "Анте", "Веста", ""]), expected);
});

test("ordering leaves the given list alone", () => {
  const picked = ["Магнус", "Анте"];
  brandOrder(picked);
  assert.deepEqual(picked, ["Магнус", "Анте"]);
});
