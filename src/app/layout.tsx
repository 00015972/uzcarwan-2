import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { ShopOverlays } from "@/components/layout/ShopOverlays";
import { ShopUiProvider } from "@/components/layout/ShopUi";
import { CartSync } from "@/lib/cart/CartSync";
import { BRAND } from "@/config/store";
import { getCustomerCode } from "@/lib/customer/session";
import { kindsInCatalog } from "@/lib/storefront/catalog";
import { CatalogProvider } from "@/lib/storefront/CatalogProvider";
import { getCatalogView, getStore } from "@/lib/storefront/store";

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
  const description = `${BRAND.name}: Weber Ultra akril emulsiya, alkid emal va yaxta lakini onlayn buyurtma qiling.`;
  return {
    // The public address, so shared links get absolute preview images.
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: `${BRAND.name}: bo'yoq va laklar`, template: `%s · ${BRAND.name}` },
    description,
    openGraph: { title: BRAND.name, description, type: "website" },
    twitter: { card: "summary", title: BRAND.name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Needed on every page (header, search, cart checks); `cache()` makes the
  // pages' own calls for the same data free.
  const customerCode = await getCustomerCode();
  const [store, catalog] = await Promise.all([getStore(), getCatalogView(customerCode)]);

  return (
    <html lang="uz" className={`${display.variable} ${inter.variable}`}>
      <body>
        <CatalogProvider
          value={{
            storeName: BRAND.name,
            products: catalog.products,
            categories: catalog.categories,
            categoryImages: catalog.categoryImages,
            showImages: catalog.showImages,
            showStock: catalog.showStock,
          }}
        >
          <ShopUiProvider>
            <CartSync />
            <Header storeName={BRAND.name} />
            <main className={styles.main}>{children}</main>
            <Footer storeName={BRAND.name} organization={store.organization} kinds={kindsInCatalog(catalog.products)} />
            <MobileNav />
            <ShopOverlays />
          </ShopUiProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
