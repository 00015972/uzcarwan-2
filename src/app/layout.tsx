import { createHash } from "node:crypto";

import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, IBM_Plex_Sans } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { FooterGate } from "@/components/layout/FooterGate";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { ShopOverlays } from "@/components/layout/ShopOverlays";
import { ShopUiProvider } from "@/components/layout/ShopUi";
import { CartSync } from "@/lib/cart/CartSync";
import { BRAND } from "@/config/store";
import { getCustomerCode } from "@/lib/customer/session";
import { CatalogProvider } from "@/lib/storefront/CatalogProvider";
import { getCatalogView, getOrganization } from "@/lib/storefront/store";

import "./globals.css";
import styles from "./layout.module.css";

/* Headings, prices, labels and buttons. It has no Cyrillic: the token stack falls back to Plex for that. */
const display = Barlow_Condensed({
  variable: "--font-barlow",
  weight: ["600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

/* Body text and product names; Cyrillic because names typed into the ERP use it. */
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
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
    <html lang="uz" className={`${display.variable} ${plex.variable}`}>
      <body>
        <CatalogProvider departments={catalog.departments} total={catalog.products.length} showImages={catalog.showImages} showStock={catalog.showStock} version={version}>
          <ShopUiProvider>
            <CartSync />
            <Header storeName={BRAND.name} />
            <main className={styles.main}>{children}</main>
            <FooterGate>
              <Footer storeName={BRAND.name} organization={organization} departments={catalog.departments} />
            </FooterGate>
            <MobileNav />
            <ShopOverlays />
          </ShopUiProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
