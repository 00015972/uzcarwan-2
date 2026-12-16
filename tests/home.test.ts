import assert from "node:assert/strict";
import { test } from "node:test";

import { departmentShelves, newArrivals } from "../src/lib/materials/home.ts";
import { departmentsInCatalog } from "../src/lib/storefront/catalog.ts";

import { product } from "./fixtures.ts";

const at = (day: number) => `2026-12-${String(day).padStart(2, "0")}T10:00:00+05:00`;
const out = { stock_type: "tracked", in_stock: false } as const;
const ids = (list: { id: number }[]) => list.map((p) => p.id);

test("new arrivals: newest first, in stock only when there are enough", () => {
  const list = [
    product({ id: 1, name: "Мих 100", created_at: at(1) }),
    product({ id: 2, name: "Узкабел ПУГНП 2х2,5", created_at: at(5) }),
    product({ id: 3, name: "Кафел клей", created_at: at(3) }),
    product({ id: 4, name: "Пена монтажная", created_at: at(4) }),
    product({ id: 5, name: "Шланг сарик", created_at: at(9), ...out }),
  ];
  assert.deepEqual(ids(newArrivals(list)), [2, 4, 3, 1]);
  // Too few in stock: the newest of everything instead.
  assert.deepEqual(ids(newArrivals(list, 8, 5)), [5, 2, 4, 3, 1]);
});

test("new arrivals show one card per family of sizes", () => {
  const list = [
    product({ id: 1, name: "Мих 100", created_at: at(2) }),
    product({ id: 2, name: "Мих 150", created_at: at(2) }),
    product({ id: 3, name: "Пена монтажная", created_at: at(1) }),
  ];
  assert.equal(newArrivals(list, 8, 1).length, 2);
});

test("department shelves: biggest departments first, in stock first, shown products skipped", () => {
  const list = [
    product({ id: 1, name: "Узкабел ПУГНП 2х2,5", ...out }),
    product({ id: 2, name: "Розетка", created_at: at(1) }),
    product({ id: 3, name: "Лампочка 12 вт" }),
    product({ id: 4, name: "Мих 100" }),
  ];
  const shelves = departmentShelves(list, departmentsInCatalog(list), { min: 1 });
  assert.equal(shelves[0].department.id, "elektr");
  assert.deepEqual(ids(shelves[0].products).at(-1), 1);
  const skipped = departmentShelves(list, departmentsInCatalog(list), { min: 1, skip: [list[1]] });
  assert.ok(!skipped.flatMap((s) => ids(s.products)).includes(2));
});
