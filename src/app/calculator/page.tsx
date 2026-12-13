import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { CalculatorView } from "@/features/calculator/CalculatorView";
import { getCustomerCode } from "@/lib/customer/session";
import { isPaintKind, paintInfo } from "@/lib/materials/paint";
import { getCatalogView } from "@/lib/storefront/store";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Bo‘yoq kalkulyatori",
  description: "Xona yoki yuza uchun qancha emulsiya, emal yoki lak kerakligini hisoblang va mos bankalarni savatga qo‘shing.",
};

export default async function CalculatorPage({ searchParams }: { searchParams: Promise<{ kind?: string | string[] }> }) {
  const { kind } = await searchParams;
  const { products } = await getCatalogView(await getCustomerCode());
  const requested = Array.isArray(kind) ? kind[0] : kind;

  return (
    <Container className={styles.page}>
      <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: "Kalkulyator" }]} />
      <header className={styles.head}>
        <h1 className={styles.title}>Qancha bo‘yoq kerak?</h1>
        <p className={styles.lead}>
          Bo‘yoq turini tanlang va o‘lchamlarni kiriting: kerakli kilogramm va eng arzon chiqadigan bankalar darhol chiqadi. Natijani bir bosishda
          savatga qo‘shish mumkin.
        </p>
      </header>
      <CalculatorView initialKind={isPaintKind(requested) ? requested : "emulsion"} products={products.filter((p) => paintInfo(p).kind)} />
    </Container>
  );
}
