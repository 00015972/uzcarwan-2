"use client";

import { Check, Info, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { Swatch } from "@/components/ui/Swatch";
import { cartFeedback } from "@/lib/cart/feedback";
import { useCart } from "@/lib/cart/useCart";
import { RESERVE, type PaintEstimate } from "@/lib/materials/calculator";
import { formatKg, kindInfo, paintInfo, planPaint, type PackPick, type SeriesPlan } from "@/lib/materials/paint";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { fmtNumber, groupTotal, money } from "@/lib/storefront/currency";

import styles from "./CalcResult.module.css";

/** At most this many lines (colours) are offered for one result. */
const MAX_PLANS = 6;

const totalOf = (picks: PackPick[]) => groupTotal(picks.map((p) => ({ currency: p.option.currency, price: p.option.price, cur_price: p.option.curPrice, qty: p.qty })));

function PickRow({ pick }: { pick: PackPick }) {
  const { product, option, qty } = pick;
  const short = Number.isFinite(option.stock) && qty > option.stock;
  return (
    <li className={styles.fit}>
      <Link href={`/product/${product.id}`} className={styles.thumb} tabIndex={-1} aria-hidden>
        <SafeImage src={option.image || product.image} alt="" sizes="56px" />
      </Link>
      <div className={styles.fitText}>
        <Link href={`/product/${product.id}`} className={styles.fitName}>
          {product.name}
        </Link>
        <span className={styles.fitMath}>
          {fmtNumber(qty)} {option.unit} × {money(option.curPrice, option.currency)} = <strong>{money(option.curPrice * qty, option.currency)}</strong>
        </span>
        {short && (
          <span className={styles.warn}>
            Omborda faqat {fmtNumber(option.stock)} {option.unit} bor
          </span>
        )}
      </div>
    </li>
  );
}

/** One line's tins, with their total and one button for all of them. */
function PlanCard({ plan }: { plan: SeriesPlan }) {
  const { add } = useCart();
  const ref = useRef<HTMLButtonElement>(null);
  const signature = JSON.stringify(plan.picks.map((p) => [p.product.id, p.qty]));
  const [added, setAdded] = useState<string | null>(null);
  const done = added === signature;

  return (
    <li className={styles.plan}>
      <div className={styles.planHead}>
        <span className={styles.planName}>
          {plan.color && <Swatch hex={plan.color.hex} size={16} />}
          {plan.series}
        </span>
        <span className={styles.planKg}>{formatKg(plan.kg)}</span>
      </div>
      <ul className={styles.fits}>
        {plan.picks.map((pick) => (
          <PickRow key={pick.product.id} pick={pick} />
        ))}
      </ul>
      <div className={styles.planFoot}>
        <strong className={styles.planTotal}>{totalOf(plan.picks)}</strong>
        <Button
          ref={ref}
          size="sm"
          variant={done ? "dark" : "primary"}
          icon={done ? <Check size={16} aria-hidden /> : <ShoppingCart size={16} aria-hidden />}
          onClick={() => {
            for (const pick of plan.picks) add(pick.product, pick.option, pick.qty);
            cartFeedback(ref.current);
            setAdded(signature);
          }}
          aria-label={`${plan.series}: ${formatKg(plan.kg)} savatga`}
        >
          {done ? "Qo‘shildi" : "Savatga"}
        </Button>
      </div>
    </li>
  );
}

/** How much paint, and the cheapest tins in the catalog that hold it. */
export function CalcResult({ estimate }: { estimate: PaintEstimate }) {
  const { products } = useCatalog();
  const type = kindInfo(estimate.kind)!;
  const plans = planPaint(products, estimate.kind, estimate.kg).slice(0, MAX_PLANS);
  const hasKind = products.some((p) => paintInfo(p).kind === estimate.kind);

  return (
    <section className={styles.card} aria-live="polite" aria-label="Natija">
      <h2 className={styles.heading}>Natija</h2>

      {estimate.kg <= 0 ? (
        <p className={styles.empty}>O‘lchamlarni kiriting: natija shu yerda chiqadi.</p>
      ) : (
        <div className={styles.need}>
          <div className={styles.needHead}>
            <span className={styles.needLabel}>{type.title} kerak</span>
            <strong className={styles.needAmount}>≈ {fmtNumber(Math.ceil(estimate.kg * 10) / 10)} kg</strong>
          </div>
          {plans.length > 0 ? (
            <>
              {plans.length > 1 && <p className={styles.choose}>{plans.some((p) => p.color) ? "Rangini tanlang:" : "Tanlang:"}</p>}
              <ul className={styles.plans}>
                {plans.map((plan) => (
                  <PlanCard key={plan.series} plan={plan} />
                ))}
              </ul>
            </>
          ) : (
            <p className={styles.none}>{hasKind ? "Hozir omborda yo‘q." : `Katalogda hozircha ${type.label.toLowerCase()} yo‘q.`}</p>
          )}
        </div>
      )}

      <dl className={styles.info}>
        {estimate.info.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>

      <ul className={styles.notes}>
        <li>
          <Info size={14} aria-hidden />
          Natija taxminiy: aniq sarf yuzaning g‘ovakligi va bo‘yash usuliga bog‘liq.
        </li>
        <li>
          <Info size={14} aria-hidden />
          {Math.round(RESERVE * 100)}% zaxira qo‘shilgan. Har bir rang uchun eng arzon chiqadigan bankalar to‘plami tanlangan.
        </li>
      </ul>
    </section>
  );
}
