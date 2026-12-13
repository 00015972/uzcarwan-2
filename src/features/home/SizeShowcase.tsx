"use client";

import Link from "next/link";
import { useState } from "react";

import { BuyControls } from "@/components/product/BuyControls";
import { NailRail } from "@/components/product/NailRail";
import { Price } from "@/components/ui/Price";
import { inStock, type RowItem } from "@/lib/materials/rows";

import styles from "./SizeShowcase.module.css";

/** Opens on `preferred` when it can be bought, else on the first one that can. */
function firstPick(items: RowItem[], preferred: number): number {
  const at = Math.max(0, preferred);
  if (inStock(items[at])) return at;
  const any = items.findIndex(inStock);
  return any >= 0 ? any : at;
}

function Foot({ item }: { item: RowItem }) {
  const option = item.options[0];
  return (
    <div className={styles.foot}>
      <Price amount={option.price} original={option.originalPrice} per={option.unit} />
      <BuyControls key={item.id} product={item} option={option} />
    </div>
  );
}

export function NailCard({ sizes }: { sizes: { mm: number; item: RowItem }[] }) {
  const items = sizes.map((s) => s.item);
  const [selected, setSelected] = useState(() => firstPick(items, sizes.findIndex((s) => s.mm === 100)));
  const item = items[selected];
  const option = item.options[0];
  return (
    <article className={`${styles.card} ${styles.nails}`}>
      <div className={styles.nailMain}>
        <h3 className={styles.title}>
          Mix <span>uzunligi, mm</span>
        </h3>
        <div className={styles.rail}>
          <NailRail sizes={sizes.map((s) => s.mm)} selected={selected} onSelect={setSelected} scale={1} />
        </div>
      </div>
      <div className={styles.nailBuy}>
        <Link href={`/product/${item.id}`} className={styles.picked}>
          {item.name}
        </Link>
        <Price amount={option.price} original={option.originalPrice} per={option.unit} />
        <BuyControls key={item.id} product={item} option={option} stacked showTotal />
      </div>
    </article>
  );
}

/** A flat cable cut across: the conductors' areas are to scale with each other. */
function CableCut({ cores, area, metal }: { cores: number; area: number; metal: "copper" | "aluminium" }) {
  const r = Math.sqrt(area / Math.PI) * 8.5;
  const sheath = r + 4.5;
  const w = sheath * 2 * cores + 10;
  const h = sheath * 2 + 10;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <rect className={styles.jacket} x={1} y={1} width={w - 2} height={h - 2} rx={h / 2 - 1} strokeWidth={1.5} />
      {Array.from({ length: cores }, (_, i) => (
        <g key={i}>
          <circle cx={5 + sheath * (2 * i + 1)} cy={h / 2} r={sheath - 0.5} fill={i % 2 ? "#cfe0ff" : "#fbf3dc"} />
          <circle cx={5 + sheath * (2 * i + 1)} cy={h / 2} r={r} fill={metal === "copper" ? "#b5622c" : "#a9afb8"} />
        </g>
      ))}
    </svg>
  );
}

export interface CableCardGroup {
  grade: string;
  metal: "copper" | "aluminium";
  sizes: { label: string; cores: number; area: number; item: RowItem }[];
}

export function CableCard({ groups }: { groups: CableCardGroup[] }) {
  const all = groups.flatMap((g) => g.sizes);
  const [selected, setSelected] = useState(() => all[firstPick(all.map((s) => s.item), all.findIndex((s) => s.area === 1.5))].item.id);
  const item = all.find((s) => s.item.id === selected)!.item;
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>Uzkabel</h3>
      {groups.map((group) => (
        <div key={group.grade} className={styles.grade}>
          <p>{group.grade}, kesimi mm²</p>
          <div className={styles.cuts} role="radiogroup" aria-label={`${group.grade} kesimi`}>
            {group.sizes.map((size) => (
              <button key={size.item.id} type="button" role="radio" aria-checked={size.item.id === selected} className={styles.cut} onClick={() => setSelected(size.item.id)}>
                <span className={styles.drawing}>
                  <CableCut {...size} metal={group.metal} />
                </span>
                {size.label}
              </button>
            ))}
          </div>
        </div>
      ))}
      <Foot item={item} />
    </article>
  );
}

export function ShadeCard({ shades }: { shades: { id: string; label: string; hex: string; item: RowItem }[] }) {
  const items = shades.map((s) => s.item);
  const [selected, setSelected] = useState(() => firstPick(items, shades.findIndex((s) => s.id === "qizil")));
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>Weber emal, 2,7 kg</h3>
      <div className={styles.shades} role="radiogroup" aria-label="Rangi">
        {shades.map((shade, i) => (
          <button key={shade.id} type="button" role="radio" aria-checked={i === selected} className={styles.shade} onClick={() => setSelected(i)}>
            <span style={{ background: shade.hex }} />
            {shade.label}
          </button>
        ))}
      </div>
      <Link href="/calculator?kind=enamel" className={styles.calc}>
        Necha banka kerakligini hisoblash
      </Link>
      <Foot item={items[selected]} />
    </article>
  );
}
