import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { FamilyRow } from "@/components/product/FamilyRow";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { DepartmentNav } from "@/features/catalog/DepartmentNav";
import { FilterBar, type Tab } from "@/features/catalog/FilterBar";
import { brandsOutOfOrder, catalogHref, PAGE_ROWS, parseFilters, parseRows, type SearchParams } from "@/features/catalog/params";
import { getCustomerCode } from "@/lib/customer/session";
import { departmentById } from "@/lib/materials/departments";
import { toRow } from "@/lib/materials/rows";
import { brandsIn, departmentsInCatalog, filterProducts, listFamilies, typesIn, type CatalogFilters } from "@/lib/storefront/catalog";
import { searchSuggestions } from "@/lib/storefront/search";
import { getCatalogView } from "@/lib/storefront/store";

import styles from "./page.module.css";

function heading({ department, type, query }: CatalogFilters): string {
  const shelf = departmentById(department);
  if (query) return `“${query}”`;
  return shelf?.types.find((t) => t.id === type)?.label ?? shelf?.title ?? "Barcha mahsulotlar";
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const shelf = departmentById(filters.department);
  return { title: heading(filters), description: shelf && !filters.query ? `${shelf.title}: ${shelf.examples}. Narxlari bilan, onlayn buyurtma.` : undefined };
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const rows = parseRows(params);
  if (brandsOutOfOrder(params)) permanentRedirect(catalogHref(filters, {}, rows));

  const catalog = await getCatalogView(await getCustomerCode());

  if (!catalog.configured) {
    return (
      <Container>
        <SetupNotice reason={catalog.reason} />
      </Container>
    );
  }

  const shelf = departmentById(filters.department);
  // Each filter offers what the ones before it left: search, department, type, brand.
  const found = filterProducts(catalog.products, { ...filters, department: null, type: null, brands: [], inStockOnly: false });
  const departments = departmentsInCatalog(found);
  const onShelf = filterProducts(found, { ...filters, query: "", type: null, brands: [], inStockOnly: false });
  const ofType = filterProducts(onShelf, { ...filters, query: "", department: null, brands: [], inStockOnly: false });
  const results = filterProducts(ofType, { ...filters, query: "", department: null, type: null });
  const families = listFamilies(results, filters);
  const suggestions = filters.query && !found.length ? searchSuggestions(filters.query, catalog.products) : [];

  // Inside a department the tabs are its types; a search shows where the results are.
  const tabs: Tab[] = shelf
    ? [
        { key: "all", label: "Hammasi", count: onShelf.length, href: catalogHref(filters, { type: null, brands: [] }), active: !filters.type },
        ...typesIn(onShelf, shelf).map((t) => ({
          key: t.id,
          label: t.label,
          count: t.count,
          href: catalogHref(filters, { type: t.id, brands: [] }),
          active: filters.type === t.id,
        })),
      ]
    : departments.map((d) => ({ key: d.id, label: d.title, count: d.count, href: catalogHref(filters, { department: d.id, type: null, brands: [] }), active: false }));

  return (
    <Container className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Bosh sahifa", href: "/" },
          ...(shelf && (filters.type || filters.query) ? [{ label: shelf.title, href: `/catalog?d=${shelf.id}` }] : []),
          { label: filters.query ? "Qidiruv" : heading(filters) },
        ]}
      />
      <div className={styles.layout}>
        <aside className={styles.aside}>
          <DepartmentNav departments={departments} filters={filters} total={found.length} />
        </aside>

        <div className={styles.main}>
          <div className={styles.head}>
            <h1 className={styles.title}>{heading(filters)}</h1>
            <p className={styles.count}>{results.length} ta mahsulot</p>
          </div>

          {found.length > 0 && (
            <div className={shelf ? undefined : styles.phoneTabs}>
              <FilterBar filters={filters} tabs={tabs} brands={shelf ? brandsIn(ofType) : []} />
            </div>
          )}

          {families.length > 0 ? (
            <>
              <ul className={styles.rows}>
                {families.slice(0, rows).map((family) => (
                  <li key={family.key}>
                    <FamilyRow row={toRow(family)} showImages={catalog.showImages} />
                  </li>
                ))}
              </ul>
              {families.length > rows && (
                <div className={styles.more}>
                  <ButtonLink href={catalogHref(filters, {}, rows + PAGE_ROWS)} variant="secondary" size="lg" scroll={false}>
                    Yana ko‘rsatish
                  </ButtonLink>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={<SearchX size={32} aria-hidden />}
              title="Hech narsa topilmadi"
              text={filters.query ? "Boshqa so‘z bilan qidirib ko‘ring. Lotin va kirill yozuvi farq qilmaydi." : "Filtrlarni o‘zgartirib ko‘ring."}
              action={
                <ButtonLink href={shelf ? `/catalog?d=${shelf.id}` : "/catalog"} variant="secondary">
                  {shelf ? `${shelf.title}: hammasi` : "Barcha mahsulotlar"}
                </ButtonLink>
              }
            />
          )}

          {suggestions.length > 0 && (
            <section>
              <h2 className={styles.suggestions}>Balki shular kerakdir</h2>
              <ul className={styles.rows}>
                {listFamilies(suggestions, filters).map((family) => (
                  <li key={family.key}>
                    <FamilyRow row={toRow(family)} showImages={catalog.showImages} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Container>
  );
}
