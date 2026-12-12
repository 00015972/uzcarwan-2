import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterPanel } from "@/features/catalog/FilterPanel";
import { FiltersDrawer } from "@/features/catalog/FiltersDrawer";
import { catalogHref, parseFilters, type SearchParams } from "@/features/catalog/params";
import { SortSelect } from "@/features/catalog/SortSelect";
import { getCustomerCode } from "@/lib/customer/session";
import { colorById, kindInfo } from "@/lib/materials/paint";
import { colorsInCatalog, filterProducts, kindsInCatalog, productsInCategory, searchSuggestions, type CatalogFilters } from "@/lib/storefront/catalog";
import type { Category } from "@/lib/storefront/types";
import { getCatalogView, getStore } from "@/lib/storefront/store";

import styles from "./page.module.css";

/** "Alkid emal · Yashil", "Ko'k", or the category's name. */
function heading(filters: CatalogFilters, category: Category | null): string | null {
  const parts = [kindInfo(filters.kind)?.title, colorById(filters.color)?.label, category?.name].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const { categories } = await getCatalogView(await getCustomerCode());
  const category = categories.find((c) => c.id === filters.categoryId) ?? null;
  return { title: heading(filters, category) ?? (filters.query ? `"${filters.query}"` : "Katalog") };
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filters = parseFilters(await searchParams);
  const customerCode = await getCustomerCode();
  const [store, catalog] = await Promise.all([getStore(), getCatalogView(customerCode)]);

  if (!catalog.configured) {
    return (
      <Container>
        <SetupNotice reason={catalog.reason ?? store.reason} error={catalog.error ?? store.error} />
      </Container>
    );
  }

  const category = catalog.categories.find((c) => c.id === filters.categoryId) ?? null;
  const parent = catalog.categories.find((c) => c.id === category?.parentId);
  const results = filterProducts(catalog.products, filters);
  const suggestions = results.length === 0 && filters.query ? searchSuggestions(filters.query, catalog.products) : [];
  const activeCount = [filters.inStockOnly, category, filters.kind, filters.color].filter(Boolean).length;
  const categoryCounts = Object.fromEntries(catalog.categories.map((c) => [c.id, productsInCategory(catalog.products, c.id).length]));
  const title = heading(filters, category);

  return (
    <Container className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Bosh sahifa", href: "/" },
          { label: "Katalog", href: title || filters.query ? "/catalog" : undefined },
          ...(parent ? [{ label: parent.name, href: `/catalog?category=${parent.id}` }] : []),
          ...(title ? [{ label: title }] : []),
        ]}
      />

      <div className={styles.head}>
        <h1 className={styles.title}>{filters.query ? <>&ldquo;{filters.query}&rdquo;</> : (title ?? "Barcha mahsulotlar")}</h1>
        <p className={styles.count}>{results.length} ta mahsulot</p>
      </div>

      <div className={styles.layout}>
        <aside className={styles.aside}>
          <Suspense>
            <FiltersDrawer activeCount={activeCount}>
              <FilterPanel
                filters={filters}
                kinds={kindsInCatalog(catalog.products)}
                colors={colorsInCatalog(catalog.products)}
                categories={catalog.categories}
                categoryCounts={categoryCounts}
                total={catalog.products.length}
              />
            </FiltersDrawer>
          </Suspense>
          <div className={styles.sortMobile}>
            <SortSelect filters={filters} />
          </div>
        </aside>

        <div className={styles.results}>
          <div className={styles.toolbar}>
            {filters.query ? (
              <Link href={catalogHref(filters, { query: "" })} className={styles.clearQuery}>
                Qidiruvni bekor qilish
              </Link>
            ) : (
              <span />
            )}
            <SortSelect filters={filters} />
          </div>

          {results.length > 0 ? (
            <ProductGrid products={results} eagerCount={4} showKind={!filters.kind} />
          ) : (
            <>
              <EmptyState
                icon={<SearchX size={32} aria-hidden />}
                title="Hech narsa topilmadi"
                text="Filtrlarni o'zgartirib ko'ring yoki boshqa so'z bilan qidiring."
                action={
                  <ButtonLink href="/catalog" variant="secondary">
                    Barcha mahsulotlar
                  </ButtonLink>
                }
              />
              {suggestions.length > 0 && (
                <section className={styles.suggestions}>
                  <h2 className={styles.suggestionsTitle}>Balki shular kerakdir</h2>
                  <ProductGrid products={suggestions} />
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
