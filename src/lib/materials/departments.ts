import type { Product } from "../storefront/types";
import { fold } from "../text.ts";

/**
 * The shop's departments. The ERP keeps nearly every product in one category
 * ("Weber"), so a product's department, type and brand are read from its
 * name. All patterns run on `fold`ed text, so one rule covers Cyrillic and
 * Latin spellings. If the shop makes an ERP category named like a department
 * ("Elektr va yoritish"), that wins over the name.
 */

export type DepartmentId = "boyoq" | "mix" | "asbob" | "elektr" | "xojalik" | "disk" | "malyar" | "plintus" | "yelim" | "payvand" | "gips" | "qorishma";

export interface ProductType {
  id: string;
  label: string;
  match: RegExp;
}

export interface Department {
  id: DepartmentId;
  title: string;
  /** What is in it, shown under the title. */
  examples: string;
  types: ProductType[];
}

/** In the order the shop shows them. */
export const DEPARTMENTS: Department[] = [
  {
    id: "boyoq",
    title: "Bo‘yoq va lak",
    examples: "Emulsiya, emal, grunt",
    types: [
      { id: "emulsiya", label: "Emulsiya", match: /emuls|vunutur/ },
      { id: "emal", label: "Emal", match: /emal|^veber|^komfo/ },
      { id: "lak", label: "Lak", match: /(^| )lak( |$)/ },
      { id: "grunt", label: "Grunt", match: /guruntovka|gruntovka/ },
      { id: "ayrazol", label: "Ayrazol", match: /ayrazol/ },
      { id: "erituvchi", label: "Erituvchi", match: /rastvor|rastvarit|razvavit|olif/ },
    ],
  },
  {
    id: "mix",
    title: "Mix va samorez",
    examples: "Mix, anker, dyubel",
    types: [
      { id: "mix", label: "Mix", match: /(^| )mih( |$)|mihcha/ },
      { id: "samorez", label: "Samorez", match: /sam[oa]rez/ },
      { id: "dyubel", label: "Dyubel-mix", match: /dubl gvoz/ },
      { id: "anker", label: "Anker", match: /anker/ },
      { id: "xomut", label: "Xomut", match: /hom[ui]t|styashka/ },
    ],
  },
  {
    id: "asbob",
    title: "Qo‘l asboblari",
    examples: "Bolg‘a, arra, ruletka",
    types: [
      { id: "olchov", label: "Metr va urvin", match: /^metr|urvin|urovin|pravila|^ugol/ },
      { id: "bolga", label: "Bolg‘a va bolta", match: /bolga|molotok|^bolta|^topar|^tesha/ },
      { id: "arra", label: "Arra va qaychi", match: /(^| )ara( |$)|kaychi|najovka/ },
      { id: "ombur", label: "Ombur va kalit", match: /ambur|kul?uch|klyuch|kluch|krakadil|plasko|kusachka/ },
      { id: "atvertka", label: "Atvertka", match: /atverka|nasatka/ },
      { id: "qulf", label: "Qulf", match: /kulf|serdichka|zamok/ },
    ],
  },
  {
    id: "elektr",
    title: "Elektr va yoritish",
    examples: "Kabel, LED, rozetka",
    types: [
      { id: "kabel", label: "Kabel", match: /kabel|apunp|apbn|pugnp|pvs|(^| )(apv|sip)( |$)|^vayr/ },
      { id: "yoritish", label: "Yoritish", match: /^led|panel|ranel|platfon|plafon|slim|lampoch|patron|^vatan/ },
      { id: "rozetka", label: "Rozetka va vilka", match: /^vesta|vilka|shtiker|^dusel kul/ },
      { id: "uzaytirgich", label: "Uzaytirgich", match: /^udin|^udnit|troynik|unversal|^sotka| sotka/ },
    ],
  },
  {
    id: "xojalik",
    title: "Bog‘ va xo‘jalik",
    examples: "Shlang, to‘r, satil",
    types: [
      { id: "shlang", label: "Shlang", match: /shlang/ },
      { id: "tor", label: "To‘r", match: /setka/ },
      { id: "satil", label: "Satil va tog‘ora", match: /satil|togora|chelak/ },
      { id: "skoch", label: "Skoch", match: /skoch/ },
      { id: "ip", label: "Ip va sim", match: /(^| )ip( |$)|^sim|tikonli|^tros|arkon|jilka/ },
      { id: "belkurak", label: "Belkurak va ketmon", match: /(^| )bel |lapatka|ketmon|shoha|grabli|^urok/ },
    ],
  },
  {
    id: "disk",
    title: "Disk va parma",
    examples: "Otreznoy, sverlo, najdak",
    types: [
      { id: "disk", label: "Disk", match: /disk|otreznoy|^luga|diamond|cherepachka|shilipovka|lepisk/ },
      { id: "parma", label: "Parma", match: /sverlo|(^| )bur |karonka|koronok/ },
      { id: "najdak", label: "Najdak", match: /najda/ },
      { id: "shotka", label: "Sim cho‘tka", match: /sim kosa|shotka tros|yojik/ },
    ],
  },
  {
    id: "malyar",
    title: "Malyarlik asboblari",
    examples: "Valik, cho‘tka, shpatel",
    types: [
      { id: "valik", label: "Valik", match: /valik/ },
      { id: "chotka", label: "Cho‘tka", match: /shotka|maklav/ },
      { id: "shpatel", label: "Shpatel", match: /shpat/ },
      { id: "andava", label: "Andava", match: /andava/ },
      { id: "skoch", label: "Malyar skoch", match: /skoch/ },
    ],
  },
  {
    id: "plintus",
    title: "Plintus, oboy, linoleum",
    examples: "Plintus, ugolok",
    types: [
      { id: "plintus", label: "Plintus", match: /puluntus|^p ?\/ ?p/ },
      { id: "ugolok", label: "Ugolok", match: /ugolo/ },
    ],
  },
  {
    id: "yelim",
    title: "Yelim, pena, germetik",
    examples: "Pena, oboy kleyi, PVA",
    types: [
      { id: "pena", label: "Pena", match: /pena/ },
      { id: "kley", label: "Kley", match: /kiley|kley|pva/ },
      { id: "germetik", label: "Germetik", match: /germetik|termostoy|akril/ },
    ],
  },
  {
    id: "payvand",
    title: "Payvandlash va himoya",
    examples: "Elektrod, qo‘lqop, kaska",
    types: [
      { id: "elektrod", label: "Elektrod", match: /elektro|elektirod|eliktirod|arsenal|monolit/ },
      { id: "qolqop", label: "Qo‘lqop", match: /perchatka/ },
    ],
  },
  {
    id: "gips",
    title: "Gipsokarton, izolyatsiya",
    examples: "Gips, profil, bazalt",
    types: [
      { id: "gips", label: "Gipsokarton", match: /gipis|forever/ },
      { id: "profil", label: "Profil", match: /prof|napravlya|mayak/ },
      { id: "izolyatsiya", label: "Izolyatsiya", match: /bazalt|polizol|pena pleks|stiklov|minivata|falga/ },
      { id: "serpyanka", label: "Serpyanka", match: /serpi?yanka/ },
    ],
  },
  {
    id: "qorishma",
    title: "Quruq qorishmalar",
    examples: "Kafel kley, rodbon, fuga",
    types: [
      { id: "kafel", label: "Kafel kley", match: /kley|kiley/ },
      { id: "rodbon", label: "Rodbon", match: /rodbon/ },
      { id: "shpaklyovka", label: "Shpaklyovka", match: /finish|atachento| vn | fas | moyu |( vn| fas| moyu)$/ },
      { id: "fuga", label: "Fuga", match: /^fuga/ },
    ],
  },
];

/** First match wins, so the narrow rules come before the broad ones. */
const RULES: [DepartmentId, RegExp][] = [
  ["elektr", /shtiker|^shit (\d|magnus)|^dusel kul|ranel \d+v/],
  ["disk", /^sim kosa/],
  ["xojalik", /^bel |^lapatka|^gupka/],
  // An axe named after a brand ("Болта акфикс") isn't glue.
  ["asbob", /^bolta /],
  ["mix", /^mihcha/],
  ["payvand", /perchatka|kovush|kaska|ochki|achki svarka/],
  ["payvand", /elektro[dt]|elektirod|eliktirod|arsenal|monolit|masa keskich|^garbid|^reduktor/],
  ["gips", /gipis|gipsokarton|forever|benefit 9,5|profil|profl|^u 03|mayak|serpiyanka|serpyanka|pvs ugol|ugolok temir|ugolog plasmas|polizol|pena pleks|bazalt|stiklov|minivata|^falga \d|shkaturka|kolsa sarik gipsa/],
  ["elektr", /kabel|^almansur|^vayr|unversal|universal (pvs|apunp|apbn)|^vatan|udin[ei]t|udnit|^vesta (vkl|riz|tv)|vilka|patron|^led \d|^led alight|panel|platfon|plafon|slim-36|karopka|^kolsa|^izolenta|saka izolenta|anten|aftomat|sotka|troynik|lampoch|^gofra|klipsa|indikator/],
  ["mix", /^mehmash|samorez|samarez|(^| )mih( |$)|dubl gvoz|^orbita|anker|^beton \(|kristik|^sink|homut|homit|^klin |zajim|plas klin|sendvich|poroh uk|gribog|probka|shayba|kapalak|agraf|^vitejka|^vityajka|9003 1,6|7024 1,6|styashka|tyaga/],
  ["disk", /disk|otreznoy|shilipovka|lepisk|sverlo|^bur |hamer bur|koronok|karonka|najdak|najdach|^luga|diamond|cherepachka|zibilo|tyorka|^ekspert|yojik|mikser|germafleks|shotka tros/],
  ["qorishma", /^((barak?a|memor) )?kafel (kley|kiley).*\d ?kg/],
  ["yelim", /kley|kiley|^pena|akf[ei]k?s|akfekis|germetik|godfih|flysk|dayson|avtosil|pva|dua ?fi|^asos|terafih|jitki steklo|kleo/],
  ["qorishma", /rodbon|finish|^fuga|^bravo|^memor (vn|fas|moyu)|^osiyo|atachento|kantak|kantajka|nalivn|gidro stop/],
  ["boyoq", /veber|^haet|komfort|komfot|emal|emuls|^kraska|ayrazol|olif|(^| )lak( |$)|rastvarit|rastvor|razvavit|guruntovka|gruntovka|^hamer|akril (zolot|ot|emal|emuls)|zolotaya korona|numeks|benefit|^isa|koler|bitum|butum|zamaska/],
  ["plintus", /lenolim|puluntus|^aboy|ante (aboy|univer)|p ?\/ ?p |^m \d|^bg|^buda|ugolog|ugolok ante/],
  ["malyar", /valik|andava|maklav|shotka|chutka|shpatel|shpatil|molyar|pulverizator|bachok|plyunka|tazik|keskich magnus/],
  ["xojalik", /shlang|satil|togora|soya setka|kush setka|setka|elak|^sim |^sim$| ip( |$)|tros|chelak|ilgak|skoch|^shit|rishotka|^dasta|ketmon|grabli|shoha|urok|tokaychi|tok kaychi|suv sepkich|lenta|fum|abifka|arkon|jilka|up[lt]o|tikonli|gaz /],
];

/** Anything no rule names: the shop's loose goods are nearly all hand tools. */
const FALLBACK: DepartmentId = "asbob";

/** Brands as written in the names; the pattern also takes the misspellings. */
const BRANDS: [string, RegExp][] = [
  ["Вебер", /(^| )veber/],
  ["Хает", /^haet/],
  ["Оскар", /oskar/],
  ["Комфорт", /komfor?t/],
  ["Хаммер", /^hamer/],
  ["Магнус", /magnus/],
  ["Мехмаш", /^mehmash/],
  ["Орбита", /^orbita/],
  ["Афикс", /(^| )af(ik?h?s|ih)( |$)/],
  ["Алмансур", /^almansur/],
  ["Узкабел", /^uzkabel/],
  ["Айрес", /^ayres/],
  ["Дусел", /dusel/],
  ["Веста", /^vesta/],
  ["Мемор", /memor/],
  ["Браво", /^bravo/],
  ["Осиё", /^osiyo/],
  ["Акфикс", /^akf[ei]/],
  ["Годфих", /^godfih/],
  ["Флйский", /^flysk/],
  ["Асос", /^asos/],
  ["Анте", /^ante| ante( |$)/],
  ["Омаго", /omago/],
  ["Доссол", /dosol/],
  ["Мустанг", /mustang/],
  ["Нео", /^neo /],
  ["Сталекс", /stal[ei]k[ei]?s/],
  ["Синогипис", /^sinogipis/],
  ["Форевер", /^forever/],
  ["Stayer", /stayer/],
];

export interface Placement {
  department: DepartmentId;
  /** A `ProductType` id of that department, or null. */
  type: string | null;
  brand: string | null;
}

const byId = new Map(DEPARTMENTS.map((d) => [d.id, d]));
const byTitle = new Map(DEPARTMENTS.map((d) => [fold(d.title), d.id]));

export function departmentById(id: string | null | undefined): Department | null {
  return byId.get(id as DepartmentId) ?? null;
}

export function departmentFromName(name: string): DepartmentId {
  const text = fold(name);
  return RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? FALLBACK;
}

const cache = new WeakMap<Product, Placement>();

/** Where a product belongs: its department, its type in it, and its brand. */
export function placement(p: Product): Placement {
  const hit = cache.get(p);
  if (hit) return hit;
  const text = fold(p.name);
  const department = byTitle.get(fold(p.category_parent_name ?? "")) ?? byTitle.get(fold(p.category_name ?? "")) ?? departmentFromName(p.name);
  const type = byId.get(department)!.types.find((t) => t.match.test(text))?.id ?? null;
  const brand = BRANDS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
  const placed: Placement = { department, type, brand };
  cache.set(p, placed);
  return placed;
}
