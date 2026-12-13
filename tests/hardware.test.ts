import assert from "node:assert/strict";
import { test } from "node:test";

import { DEPARTMENTS, placement } from "../src/lib/materials/departments.ts";
import { groupFamilies } from "../src/lib/materials/families.ts";
import { cableGroups, enamelShades, nailSizes } from "../src/lib/materials/showcase.ts";
import { departmentsInCatalog, familyOf, filterProducts, listFamilies, similarProducts, type CatalogFilters } from "../src/lib/storefront/catalog.ts";
import { departmentOf, searchProducts, searchSuggestions } from "../src/lib/storefront/search.ts";
import { fold } from "../src/lib/text.ts";

import { hardware, named, product } from "./fixtures.ts";

const filters: CatalogFilters = { department: null, type: null, brands: [], query: "", inStockOnly: false, sort: "default" };
const names = (list: { name: string }[]) => list.map((p) => p.name);
const labels = (name: string) => familyOf(named(name), hardware)?.members.map((m) => m.label);

test("Latin and Cyrillic spellings fold to the same text", () => {
  assert.equal(fold("Саморез"), fold("samorez"));
  assert.equal(fold("кўк"), fold("ko‘k"));
  assert.equal(fold("ko'k"), fold("кук"));
  assert.equal(fold("Қалам"), fold("qalam"));
  assert.equal(fold("2х2,5"), fold("2x2.5"));
  assert.equal(fold("2×2,5"), fold("2х2,5"));
});

test("the name decides the department, not the ERP's one category", () => {
  const at = (name: string) => placement(named(name));
  assert.deepEqual(at("Мехмаш саморез кора 3,5х30 15 кг"), { department: "mix", type: "samorez", brand: "Мехмаш" });
  assert.equal(at("Узкабел ПУГНП 2х2,5").department, "elektr");
  assert.equal(at("Вебер Кизил 2,7кг").department, "boyoq");
  assert.equal(at("Синогипис 12,5 мм (50)").department, "gips");
  assert.equal(at("Барака кафел клей 25 кг").department, "qorishma");
  assert.equal(at("Болга афикс 1500гр").department, "asbob");
  assert.equal(at("Перчатка магнус кук (0444)").type, "qolqop");
  assert.equal(at("Эксперт электрод 3").department, "payvand");
  assert.equal(at("Годфих пена 750гр (55l)").department, "yelim");
});

test("a category the shop names after a department wins over the name", () => {
  const title = DEPARTMENTS.find((d) => d.id === "xojalik")!.title;
  assert.equal(placement(product({ id: 1, name: "Мих 100", category_name: title })).department, "xojalik");
  // As typed in the ERP, with plain apostrophes.
  assert.equal(placement(product({ id: 2, name: "Мих 100", category_name: "Bog' va xo'jalik" })).department, "xojalik");
});

test("every product is in exactly one department", () => {
  assert.equal(departmentsInCatalog(hardware).reduce((sum, d) => sum + d.count, 0), hardware.length);
});

test("sizes of one thing become one row, smallest first", () => {
  assert.deepEqual(labels("Мих 100"), ["20", "40", "100", "150", "200"]);
  // The shared diameter moves to the title; the box weight is no size.
  const screws = familyOf(named("Мехмаш саморез кора 3,5х30 15 кг"), hardware)!;
  assert.equal(screws.title, "Мехмаш саморез кора 3,5");
  assert.deepEqual(screws.members.map((m) => m.label), ["1,6", "19", "30", "41"]);
  // "075" is 0,75 with the comma dropped.
  assert.deepEqual(labels("Узкабел ПУГНП 2х2,5"), ["2×0,75", "2×2,5"]);
  assert.deepEqual(labels("Синогипис 12,5 мм (50)"), ["9,5 мм", "12,5 мм"]);
  // Two makers of one glue are two goods.
  assert.equal(familyOf(named("Барака кафел клей 25 кг"), hardware), null);
});

test("shades of one paint are one row with swatches", () => {
  const paints = familyOf(named("Вебер Кизил 2,7кг"), hardware)!;
  assert.equal(paints.members.length, 5);
  assert.ok(paints.members.every((m) => m.hex));
  assert.ok(paints.members.some((m) => m.label === "Ko‘k"));
});

test("grouping loses and repeats nothing", () => {
  const ids = groupFamilies(hardware).flatMap((f) => f.members.map((m) => m.product.id));
  assert.equal(ids.length, hardware.length);
  assert.equal(new Set(ids).size, hardware.length);
});

test("search finds Cyrillic names by Latin words, sizes and Uzbek synonyms", () => {
  assert.equal(searchProducts(hardware, "samorez 3,5").length, 4);
  assert.deepEqual(names(searchProducts(hardware, "kabel 2x2.5")).sort(), ["Узкабел АПУНП 2х2,5 (250м)", "Узкабел ПУГНП 2х2,5"]);
  assert.equal(searchProducts(hardware, "mix 100")[0].name, "Мих 100");
  assert.equal(searchProducts(hardware, "мих 100")[0].name, "Мих 100");
  assert.deepEqual(names(searchProducts(hardware, "qo‘lqop")), ["Перчатка магнус кук (0444)"]);
  assert.equal(searchProducts(hardware, "gipsokarton").length, 3);
  assert.deepEqual(names(searchProducts(hardware, "weber ko‘k")), ["Вебер Синий 2,7кг"]);
  assert.deepEqual(names(searchProducts(hardware, "ART-000005")), ["Мих 100"]);
  assert.equal(departmentOf(searchProducts(hardware, "samorez"))?.id, "mix");
});

test("a misspelt word gets suggestions instead of nothing", () => {
  assert.deepEqual(searchProducts(hardware, "elektrot"), []);
  assert.deepEqual(names(searchSuggestions("elektrot", hardware)), ["Эксперт электрод 3"]);
});

test("filters combine, and sold-out rows sink", () => {
  const mix = filterProducts(hardware, { ...filters, department: "mix" });
  assert.equal(mix.length, 9);
  assert.equal(filterProducts(hardware, { ...filters, department: "mix", type: "samorez", brands: ["Мехмаш"] }).length, 4);
  const soldOut = hardware.map((p) => (/саморез/.test(p.name) ? { ...p, stock_type: "tracked", in_stock: false } : p));
  assert.equal(filterProducts(soldOut, { ...filters, department: "mix", inStockOnly: true }).length, 5);
  const rows = listFamilies(filterProducts(soldOut, { ...filters, department: "mix" }), filters);
  assert.deepEqual(rows.map((f) => f.title), ["Мих", "Мехмаш саморез кора 3,5"]);
  const cheapest = listFamilies(hardware, { query: "", sort: "price-asc" });
  assert.equal(cheapest[0].title, "Узкабел АПУНП");
});

test("similar products stay in the department and leave out the same family", () => {
  const similar = similarProducts(named("Узкабел ПУГНП 2х2,5"), hardware);
  assert.ok(similar.length > 0);
  for (const p of similar) {
    assert.equal(placement(p).department, "elektr");
    assert.ok(!/ПУГНП/.test(p.name));
  }
});

test("the home page picks nails, cables and shades out of the feed", () => {
  assert.deepEqual(nailSizes(hardware)?.map((n) => n.mm), [20, 40, 100, 150, 200]);
  const cables = cableGroups(hardware)!;
  assert.deepEqual(cables.map((g) => [g.grade, g.metal, g.sizes.map((s) => s.label)]), [
    ["ПУГНП", "copper", ["2×0,75", "2×2,5"]],
    ["АПУНП", "aluminium", ["2×2,5", "2×4"]],
  ]);
  assert.deepEqual(enamelShades(hardware)?.map((s) => s.color.id), ["qizil", "bordo", "yashil", "kok", "antratsit"]);
  // Too few left to be worth a block.
  assert.equal(nailSizes(hardware.slice(0, 5)), null);
  assert.equal(enamelShades([]), null);
});
