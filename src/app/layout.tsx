import { createHash } from "node:crypto";

import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ShopOverlays } from "@/components/layout/ShopOverlays";
import { ShopUiProvider } from "@/components/layout/ShopUi";
import { CartSync } from "@/lib/cart/CartSync";
import { BRAND } from "@/config/store";
import { getCustomerCode } from "@/lib/customer/session";
import { CatalogProvider } from "@/lib/storefront/CatalogProvider";
import { getCatalogView, getOrganization } from "@/lib/storefront/store";

import "./globals.css";
import styles from "./layout.module.css";

/* Headings, prices and labels, like the logo's tagline. Cyrillic too: product names can reach headings. */
const display = Montserrat({
  variable: "--font-montserrat",
  weight: ["600", "700", "800"],
  subsets: ["latin", "latin-ext", "cyrillic"],
});

/* Body text and product names; Cyrillic because names typed into the ERP may use it. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const description = `${BRAND.name}: mix va samorez, kabel, gipsokarton, bo‘yoq, quruq qorishma va asboblar. Qurilish va xo‘jalik mollarini onlayn buyurtma qiling.`;
  return {
    // The public address, so shared links get absolute preview images.
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: `${BRAND.name}: qurilish va xo‘jalik mollari`, template: `%s · ${BRAND.name}` },
    description,
    openGraph: { title: BRAND.name, description, type: "website" },
    twitter: { card: "summary", title: BRAND.name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Needed on every page (menu, footer); `cache()` makes the pages' own calls
  // for the same data free.
  const customerCode = await getCustomerCode();
  const [organization, catalog] = await Promise.all([getOrganization(), getCatalogView(customerCode)]);
  // Tells the browser's catalog one customer's prices from another's, without the code itself.
  const version = customerCode ? createHash("sha256").update(customerCode).digest("hex").slice(0, 12) : "";

  return (
    <html lang="uz" className={`${display.variable} ${inter.variable}`}>
      <body>
        <CatalogProvider departments={catalog.departments} total={catalog.products.length} showImages={catalog.showImages} showStock={catalog.showStock} version={version}>
          <ShopUiProvider>
            <CartSync />
            <Header storeName={BRAND.name} />
            <main className={styles.main}>{children}</main>
            <Footer storeName={BRAND.name} organization={organization} departments={catalog.departments} />
            <ShopOverlays />
          </ShopUiProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
