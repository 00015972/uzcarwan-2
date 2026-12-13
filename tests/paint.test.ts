import assert from "node:assert/strict";
import { test } from "node:test";

import { isOutOfStock, productOptions } from "../src/lib/materials/options.ts";
import { colorFromName, coverage, formatKg, packKgFromName, packRange, packSizes, paintInfo, seriesName } from "../src/lib/materials/paint.ts";
import { productSpecs } from "../src/lib/materials/specs.ts";
import { allowsDecimal, unitKind, unitLabel } from "../src/lib/materials/units.ts";
import { similarProducts } from "../src/lib/storefront/catalog.ts";

import { boxed, catalog, lak, oqSmall, shades, siniy, vn10, vn14, vn20, vn4, yashilLarge, yashilSmall } from "./fixtures.ts";

test("the paint type comes from the name, or from a colour word", () => {
  assert.equal(paintInfo(vn20).kind, "emulsion");
  assert.equal(paintInfo(lak).kind, "varnish");
  assert.equal(paintInfo(yashilLarge).kind, "enamel");
  // "SINIY" and "UNIVERSAL OQ" say only a colour: tins sold by colour are enamels.
  assert.equal(paintInfo(siniy).kind, "enamel");
  assert.equal(paintInfo(oqSmall).kind, "enamel");
  assert.equal(paintInfo({ ...vn20, name: "Akril emal oq 2.7 kg" }).kind, "enamel");
  assert.equal(paintInfo({ ...vn20, name: "Cho'tka 50 mm" }).kind, null);
});

test("colours are read in Uzbek, Russian and English", () => {
  assert.equal(colorFromName("WEBER SINIY 0.9KG")?.label, "Ko‘k");
  assert.equal(colorFromName("WEBER YASHIL 09KG")?.id, "yashil");
  assert.equal(colorFromName("Emal ko‘k 2.7 kg")?.id, "kok");
  assert.equal(colorFromName("Эмаль белая")?.id, "oq");
  assert.equal(colorFromName("Emal to'q sariq")?.id, "toq-sariq");
  assert.equal(colorFromName("WEBER YAHTA LAK 2.3KG"), null);
  // A colour word inside another word doesn't count.
  assert.equal(colorFromName("Qoraqalpoq"), null);
});

test("pack sizes and lines come from the name", () => {
  assert.equal(packKgFromName("WEBER YASHIL  2.7KG"), 2.7);
  assert.equal(packKgFromName("WEBER VUNUTURINNI 20KG"), 20);
  assert.equal(packKgFromName("Emal 2,7 kg"), 2.7);
  // "09KG" is a 0.9 kg tin with the point dropped.
  assert.equal(packKgFromName("WEBER YASHIL 09KG"), 0.9);
  assert.equal(packKgFromName("Cho'tka"), null);
  assert.equal(seriesName("WEBER YASHIL  2.7KG"), "WEBER YASHIL");
  assert.equal(paintInfo(yashilSmall).seriesKey, paintInfo(yashilLarge).seriesKey);
  assert.deepEqual(packSizes(vn20, catalog).map((p) => p.id), [vn4.id, vn10.id, vn14.id, vn20.id]);
  assert.deepEqual(packSizes(siniy, catalog), []);
  assert.equal(packRange(catalog), "0.9–20 kg");
  assert.equal(packRange([lak]), "2.3 kg");
  assert.equal(formatKg(0.9), "0.9 kg");
});

test("coverage per tin follows the type's usual consumption", () => {
  assert.deepEqual(coverage(0.9, "enamel"), { min: 5, max: 9 });
  assert.deepEqual(coverage(20, "emulsion"), { min: 80, max: 133 });
});

test("spec rows name the type, colour, pack and coverage", () => {
  const rows = Object.fromEntries(productSpecs(yashilLarge, productOptions(yashilLarge)[0]).map((r) => [r.label, r]));
  assert.equal(rows["Turi"].value, "Alkid emal");
  assert.equal(rows["Rangi"].value, "Yashil");
  assert.equal(rows["Rangi"].swatch, "#1f7a3f");
  assert.equal(rows["Qadoq"].value, "2.7 kg");
  assert.equal(rows["Yetadi"].value, "15–27 m², bir qatlam");
  assert.match(rows["Yetadi"].note!, /Taxminiy/);
  const lakRows = productSpecs(lak, productOptions(lak)[0]).map((r) => r.label);
  assert.ok(!lakRows.includes("Rangi"));
});

test("similar products skip the product's own other sizes", () => {
  const similar = similarProducts(vn20, catalog).map((p) => p.id);
  assert.ok(!similar.includes(vn4.id) && !similar.includes(vn14.id));
  // The two green tins are one row here, so one of them stands for both.
  assert.ok(similar.includes(yashilLarge.id) !== similar.includes(yashilSmall.id));
  assert.equal(similar.length, catalog.length - 4 - 1);
});

test("unit names from the ERP map to kinds and labels", () => {
  assert.equal(unitKind("Dona"), "piece");
  assert.equal(unitKind("Kilogram"), "kg");
  assert.equal(unitKind("Litr"), "l");
  assert.equal(unitLabel("Kilogram"), "kg");
  assert.equal(allowsDecimal("Kilogram"), true);
  assert.equal(allowsDecimal("Dona"), false);
});

test("units of one product share its stock; variants keep their own", () => {
  const [piece, box] = productOptions(boxed);
  assert.equal(piece.stock, 20);
  assert.equal(box.stock, 5);
  assert.equal(box.pool, piece.pool);
  assert.equal(box.label, "Quti");

  const [red, yellow] = productOptions(shades);
  assert.equal(red.pool, "v501");
  assert.equal(red.stock, 12);
  assert.equal(yellow.inStock, false);
  assert.equal(isOutOfStock(shades), false);
});

test("USD prices keep their currency beside the so'm figure", () => {
  const [option] = productOptions(vn20);
  assert.equal(option.currency, "USD");
  assert.equal(option.curPrice, 19);
  assert.equal(option.price, 229900);
});
