import assert from "node:assert/strict";
import { test } from "node:test";

import { defaultValues, estimatePaint, paintArea, PAINT_FIELDS } from "../src/lib/materials/calculator.ts";
import { planPaint } from "../src/lib/materials/paint.ts";

import { byWeight, catalog, lak, siniy, vn20, vn4, yashilLarge, yashilSmall } from "./fixtures.ts";

const values = (over: Record<string, number | string> = {}) => {
  const base = { ...defaultValues(), ...over };
  // The rate follows the type unless one is given, as in the form.
  if (!("rate" in over)) base.rate = (PAINT_FIELDS.find((f) => f.id === "rate") as { auto: (v: typeof base) => number }).auto(base);
  return base;
};

test("a room: walls less openings, plus the ceiling", () => {
  // 2 × (5 + 4) × 2.7 − 4 = 44.6 m² of wall, + 20 m² of ceiling.
  assert.ok(Math.abs(paintArea(values()) - 64.6) < 1e-9);
  assert.ok(Math.abs(paintArea(values({ ceiling: "no" })) - 44.6) < 1e-9);
  const { kg, kind } = estimatePaint(values());
  assert.equal(kind, "emulsion");
  // 64.6 m² × 2 coats × 0.2 kg/m² + 10% reserve.
  assert.ok(Math.abs(kg - 64.6 * 2 * 0.2 * 1.1) < 1e-9);
});

test("enamel and varnish go on a measured area at their own rate", () => {
  const enamel = estimatePaint(values({ kind: "enamel", area: 10 }));
  assert.ok(Math.abs(enamel.area - 10) < 1e-9);
  assert.ok(Math.abs(enamel.kg - 10 * 2 * 0.13 * 1.1) < 1e-9);
  // The room fields don't apply to enamel even when "room" is still chosen.
  assert.ok(Math.abs(estimatePaint(values({ kind: "enamel", mode: "room", area: 10 })).area - 10) < 1e-9);
  assert.ok(Math.abs(estimatePaint(values({ kind: "varnish", area: 10 })).kg - 2.2) < 1e-9);
  assert.equal(estimatePaint(values({ kind: "varnish", area: 10, rate: 0.12 })).kg.toFixed(3), "2.640");
});

test("emulsion: the cheapest mix of buckets, not the fewest", () => {
  const [plan] = planPaint(catalog, "emulsion", 28.424);
  // 10 and 14 kg are sold out; 20 + 3 × 4 kg (32 kg) costs less than 2 × 20 kg or 8 × 4 kg.
  assert.deepEqual(plan.picks.map((p) => [p.product.id, p.qty]), [[vn20.id, 1], [vn4.id, 3]]);
  assert.equal(plan.kg, 32);
  assert.equal(plan.series, "WEBER VUNUTURINNI");
});

test("enamel offers each colour line with its own tins", () => {
  const plans = planPaint(catalog, "enamel", 2.86);
  assert.deepEqual(plans.map((p) => p.color?.id), ["kok", "yashil"]);
  // Only 0.9 kg of blue: four tins.
  assert.deepEqual(plans[0].picks.map((p) => [p.product.id, p.qty]), [[siniy.id, 4]]);
  // Green: 2.7 + 0.9 kg is cheaper than four small tins.
  assert.deepEqual(plans[1].picks.map((p) => [p.product.id, p.qty]), [[yashilLarge.id, 1], [yashilSmall.id, 1]]);
});

test("varnish rounds up to whole tins; paint sold by weight is bought by weight", () => {
  assert.deepEqual(planPaint(catalog, "varnish", 2.2)[0].picks.map((p) => [p.product.id, p.qty]), [[lak.id, 1]]);
  assert.deepEqual(planPaint(catalog, "varnish", 2.4)[0].picks.map((p) => [p.product.id, p.qty]), [[lak.id, 2]]);
  assert.equal(planPaint([byWeight], "emulsion", 12.34)[0].picks[0].qty, 12.4);
});

test("large amounts stay exact and fast", () => {
  const [plan] = planPaint(catalog, "emulsion", 1000);
  assert.deepEqual(plan.picks.map((p) => [p.product.id, p.qty]), [[vn20.id, 50]]);
});

test("nothing to buy for nothing to paint", () => {
  assert.deepEqual(planPaint(catalog, "emulsion", 0), []);
  assert.deepEqual(planPaint(catalog, "varnish", -1), []);
  assert.equal(estimatePaint(values({ kind: "enamel", area: 0 })).kg, 0);
});
