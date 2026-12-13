"use client";

import { ArrowLeftRight, Banknote, Check, CreditCard, Crosshair, Info, MapPin, ShoppingCart, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Segmented } from "@/components/ui/Segmented";
import { STORE_CONTACT } from "@/config/store";
import { toOrderItems } from "@/lib/cart/lines";
import { useCart } from "@/lib/cart/useCart";
import { useCustomer } from "@/lib/customer/useCustomer";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { fmtNumber, money, payPrice, payTotal, rateOf, som, usdRate, type PayCurrency } from "@/lib/storefront/currency";
import type { CustomerAccountResponse, DeliveryType, OrderPayload } from "@/lib/storefront/types";

import styles from "./CheckoutForm.module.css";
import { MapPicker, reverseGeocode } from "./MapPicker";
import { OrderSuccess } from "./OrderSuccess";

/** Both are paid when the goods arrive (or at pickup); nothing is charged online. */
const PAYMENTS = [
  { value: "cash", title: "Naqd pul", text: "Mahsulot yetib kelganda yoki olib ketishda", Icon: Banknote },
  { value: "card", title: "Karta orqali", text: "Terminal orqali, mahsulot yetib kelganda", Icon: CreditCard },
];

/** Shown only when something is priced in dollars, so there is a rate. */
const CURRENCIES: { value: PayCurrency; title: string; text: string }[] = [
  { value: "UZS", title: "So‘m", text: "Hammasi so‘mda" },
  { value: "USD", title: "Dollar", text: "Hammasi dollarda" },
  { value: "MIX", title: "Dollar + so‘m", text: "Har biri o‘z valyutasida" },
];

const CURRENCY_CHIP: Record<PayCurrency, string> = { UZS: "so‘m", USD: "USD", MIX: "USD + so‘m" };

export function CheckoutForm() {
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const { customer } = useCustomer();
  const { products, reload } = useCatalog();

  // Null means untouched, so the signed-in customer's profile can prefill
  // the fields without overwriting anything typed.
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ code: string; name: string; phone: string } | null>(null);
  const [delivery, setDelivery] = useState<DeliveryType>("courier");
  const [payment, setPayment] = useState("cash");
  const [currency, setCurrency] = useState<PayCurrency>("UZS");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [note, setNote] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderNo, setOrderNo] = useState<string | null>(null);
  const courier = delivery === "courier";

  // The choice is shown to the customer only; the ERP prices the order itself.
  // Without a dollar price there is no rate, and each line keeps its currency.
  // Until the catalog has loaded, the cart's own dollar lines give it.
  const rate = usdRate(products) ?? rateOf(items);
  // "Dollar + so'm" only differs from the other two when the cart mixes currencies.
  const mixed = new Set(items.map((item) => item.currency || "")).size > 1;
  // Card terminals take so'm only.
  const cardLocked = payment === "card";
  const mode: PayCurrency = rate === null ? "MIX" : cardLocked || (currency === "MIX" && !mixed) ? "UZS" : currency;
  const priced = items.map((item) => ({ item, ...payPrice(item, mode, rate ?? 0) }));
  const converted = priced.some((line) => line.converted);
  const total = payTotal(items, mode, rate ?? 0);
  const hint = cardLocked
    ? "Karta orqali to‘lov faqat so‘mda qabul qilinadi. Dollarda to‘lash uchun naqd pulni tanlang."
    : mode === "MIX"
      ? "Dollar narxdagi mahsulotlar uchun dollarda, qolganlari uchun so‘mda to‘laysiz."
      : converted
        ? `${mode === "UZS" ? "Dollar" : "So‘m"} narxdagi mahsulotlar bugungi kurs bo‘yicha ${mode === "UZS" ? "so‘mda" : "dollarda"} hisoblandi.`
        : "";

  const code = customer?.customer_code;
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    fetch(`/api/customer?code=${encodeURIComponent(code)}`)
      .then((response) => (response.ok ? (response.json() as Promise<CustomerAccountResponse>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        const p = data.customer ?? {};
        setProfile({ code, name: p.name || p.customer_name || "", phone: p.phone || p.phone_number || "" });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [code]);

  const known = profile && profile.code === code ? profile : null;
  const nameValue = name ?? (known?.name || customer?.name || customer?.customer_name || "");
  const phoneValue = phone ?? (known?.phone || customer?.phone || customer?.phone_number || "");

  const locateMe = () => {
    if (!navigator.geolocation) {
      setError("Qurilma joylashuvni aniqlay olmaydi");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        setCoords({ lat: p.coords.latitude, lng: p.coords.longitude });
        const found = await reverseGeocode(p.coords.latitude, p.coords.longitude);
        if (found) setAddress(found);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError("Joylashuvga ruxsat berilmadi");
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nameValue.trim() || !phoneValue.trim()) {
      setError("Ism va telefon raqami majburiy");
      return;
    }
    if (courier && !address.trim() && !coords) {
      setError("Manzilni kiriting yoki xaritadan belgilang");
      return;
    }
    setError("");
    setSubmitting(true);

    const payload: OrderPayload = {
      customer_name: nameValue.trim(),
      phone: phoneValue.trim(),
      delivery_type: delivery,
      payment_method: payment,
      ...(courier ? { address: address.trim(), landmark: landmark.trim() } : {}),
      ...(courier && coords ? { latitude: coords.lat, longitude: coords.lng } : {}),
      ...(code ? { customer_code: code } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
      items: toOrderItems(items),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      // Stock moved since the page loaded: a fresh catalog re-caps the cart.
      if (response.status === 409) reload();
      if (!response.ok) throw new Error(data.error || "Xatolik yuz berdi");
      setOrderNo(data.order_no);
      clear();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderNo) return <OrderSuccess orderNo={orderNo} onClose={() => router.push("/")} />;
  if (!ready) return <div className={styles.skeleton} aria-busy="true" />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart size={32} aria-hidden />}
        title="Savat bo‘sh"
        text="Buyurtma berish uchun avval kerakli mahsulotni savatga qo‘shing."
        action={<ButtonLink href="/catalog">Katalogga o‘tish</ButtonLink>}
      />
    );
  }

  return (
    <form className={styles.layout} onSubmit={submit} noValidate>
      <div className={styles.form}>
        <h1 className={styles.title}>Buyurtmani rasmiylashtirish</h1>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Qabul qiluvchi</h2>
          <label className={styles.field}>
            <span className={styles.label}>Ismingiz</span>
            <input
              className={styles.input}
              autoComplete="name"
              value={nameValue}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ism Familiya"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Telefon raqam</span>
            <input
              className={styles.input}
              type="tel"
              autoComplete="tel"
              value={phoneValue}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+998 90 000 00 00"
            />
          </label>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Yetkazib berish</h2>
          <Segmented
            label="Yetkazib berish usuli"
            value={delivery}
            onChange={setDelivery}
            options={[
              { value: "courier", label: "Yetkazib berish" },
              { value: "pickup", label: "O‘zim olib ketaman" },
            ]}
          />
          {courier && (
            <>
              <label className={styles.field}>
                <span className={styles.label}>Manzil</span>
                <input
                  className={styles.input}
                  autoComplete="street-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Ko‘cha, uy, xonadon"
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Mo‘ljal (ixtiyoriy)</span>
                <input
                  className={styles.input}
                  value={landmark}
                  onChange={(event) => setLandmark(event.target.value)}
                  placeholder="Masalan: maktab yonidagi yangi uy"
                />
              </label>
              <div className={styles.locationButtons}>
                <Button variant="secondary" onClick={locateMe} disabled={locating} icon={<Crosshair size={16} aria-hidden />}>
                  {locating ? "Aniqlanmoqda..." : "Meni topish"}
                </Button>
                <Button variant="secondary" onClick={() => setMapOpen(true)} icon={<MapPin size={16} aria-hidden />}>
                  Xaritadan belgilash
                </Button>
              </div>
              {coords && (
                <p className={styles.located}>
                  <Check size={14} aria-hidden /> Joylashuv belgilandi
                </p>
              )}
            </>
          )}
          {!courier && (
            <p className={styles.pickup}>
              <Store size={18} aria-hidden />
              <span>
                {STORE_CONTACT.address ? (
                  <>
                    Olib ketish manzili: <strong>{STORE_CONTACT.address}</strong>
                    {STORE_CONTACT.landmark && ` (${STORE_CONTACT.landmark})`}
                    {STORE_CONTACT.hours && `. ${STORE_CONTACT.hours}`}
                  </>
                ) : (
                  "Buyurtma tayyor bo‘lganda do‘kon qo‘ng‘iroq qilib, olib ketish manzili va vaqtini aytadi."
                )}
              </span>
            </p>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>To‘lov usuli</h2>
          <div className={styles.payments} role="radiogroup" aria-label="To‘lov usuli">
            {PAYMENTS.map(({ value, title, text, Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={payment === value}
                className={styles.payment}
                onClick={() => setPayment(value)}
              >
                <Icon size={22} aria-hidden />
                <span className={styles.paymentText}>
                  <span className={styles.paymentTitle}>{title}</span>
                  <span className={styles.paymentSub}>{text}</span>
                </span>
                <span className={styles.radio} aria-hidden />
              </button>
            ))}
          </div>
          {rate !== null && (
            <div className={styles.currency}>
              <div className={styles.currencyHead}>
                <span id="pay-currency" className={styles.label}>
                  Qaysi valyutada to‘laysiz?
                </span>
                <span className={styles.currencyRate}>1 $ = {som(rate)}</span>
              </div>
              <div className={styles.currencies} role="radiogroup" aria-labelledby="pay-currency">
                {CURRENCIES.filter(({ value }) => value !== "MIX" || mixed).map(({ value, title, text }) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={mode === value}
                    disabled={cardLocked && value !== "UZS"}
                    className={`${styles.payment} ${styles.currencyOption}`}
                    onClick={() => setCurrency(value)}
                  >
                    <span className={styles.currencyTop}>
                      <span className={styles.paymentTitle}>{title}</span>
                      <span className={styles.radio} aria-hidden />
                    </span>
                    <span className={styles.currencyAmount}>{payTotal(items, value, rate)}</span>
                    <span className={styles.paymentSub}>{text}</span>
                  </button>
                ))}
              </div>
              {hint && (
                <p className={`${styles.hint} ${cardLocked ? styles.hintLocked : ""}`}>
                  <Info size={16} aria-hidden />
                  <span>{hint}</span>
                </p>
              )}
            </div>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Izoh</h2>
          <label className={styles.field}>
            <span className={styles.label}>Do‘kon uchun izoh (ixtiyoriy)</span>
            <textarea
              className={`${styles.input} ${styles.textarea}`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Masalan: yukni tushirishga yordam kerak, qo‘ng‘iroq uchun qulay vaqt"
            />
          </label>
        </section>
      </div>

      <aside className={styles.summary}>
        <div className={styles.summaryHead}>
          <h2 className={styles.cardTitle}>Buyurtmangiz</h2>
          {rate !== null && <span className={styles.currencyChip}>{CURRENCY_CHIP[mode]}</span>}
        </div>
        <ul className={styles.items}>
          {priced.map(({ item, ...pay }) => (
            <li key={item.key} className={styles.item}>
              <span className={styles.itemName}>
                {item.name}
                {item.option_label && <span className={styles.itemOption}> · {item.option_label}</span>}
                <span className={styles.itemAmount}>
                  {fmtNumber(item.qty)} {item.unit} × {money(pay.price, pay.currency)}
                </span>
              </span>
              <span className={styles.itemTotal}>
                {money(pay.price * item.qty, pay.currency)}
                {pay.converted && <span className={styles.itemConverted}>kurs bo‘yicha</span>}
              </span>
            </li>
          ))}
        </ul>
        {converted && rate !== null && (
          <div className={styles.rate}>
            <span className={styles.rateRow}>
              <span>
                <ArrowLeftRight size={14} aria-hidden /> Dollar kursi
              </span>
              <strong>1 $ = {som(rate)}</strong>
            </span>
            <span className={styles.rateNote}>Do‘konning bugungi kursi.</span>
          </div>
        )}
        <div className={styles.total}>
          <span>Jami</span>
          <strong>{total}</strong>
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" block disabled={submitting} className={styles.submit}>
          {submitting ? (
            "Yuborilmoqda..."
          ) : (
            <>
              <span>Buyurtmani tasdiqlash</span>
              <span className={styles.submitAmount}>{total}</span>
            </>
          )}
        </Button>
      </aside>

      <MapPicker
        open={mapOpen}
        initial={coords}
        onPick={(lat, lng, found) => {
          setCoords({ lat, lng });
          if (found) setAddress(found);
          setMapOpen(false);
        }}
        onClose={() => setMapOpen(false)}
      />
    </form>
  );
}
