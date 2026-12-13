import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { ProductRows } from "@/components/product/ProductRows";
import { Container } from "@/components/ui/Container";
import { ProductDetail } from "@/features/product/ProductDetail";
import { getCustomerCode } from "@/lib/customer/session";
import { departmentById, placement } from "@/lib/materials/departments";
import { rowItem, toRow } from "@/lib/materials/rows";
import { familyOf, similarProducts } from "@/lib/storefront/catalog";
import { findProduct, getCatalogView } from "@/lib/storefront/store";

import styles from "./page.module.css";

type Params = Promise<{ id: string }>;
type Search = Promise<{ o?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const product = await findProduct(Number(id), await getCustomerCode());
  if (!product) return { title: "Mahsulot topilmadi" };
  const description = product.description?.trim() || `${product.name}. ${departmentById(placement(product).department)!.title}.`;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: product.image ? [product.image] : undefined },
  };
}

export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ id }, { o }] = await Promise.all([params, searchParams]);
  const productId = Number(id);
  if (!Number.isFinite(productId)) notFound();

  const customerCode = await getCustomerCode();
  const [product, catalog] = await Promise.all([findProduct(productId, customerCode), getCatalogView(customerCode)]);

  if (!catalog.configured) {
    return (
      <Container>
        <SetupNotice reason={catalog.reason} />
      </Container>
    );
  }
  if (!product) notFound();

  const department = departmentById(placement(product).department)!;
  const family = familyOf(product, catalog.products);
  const similar = similarProducts(product, catalog.products);

  return (
    <Container className={styles.page}>
      <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: department.title, href: `/catalog?d=${department.id}` }, { label: product.name }]} />

      <ProductDetail
        key={product.id}
        product={product}
        family={family ? toRow(family) : null}
        initialOption={(Array.isArray(o) ? o[0] : o) ?? null}
        showStock={catalog.showStock}
        showImages={catalog.showImages}
      />

      {similar.length > 0 && (
        <section className={styles.similar}>
          <h2 className={styles.similarTitle}>O‘xshash mahsulotlar</h2>
          <ProductRows items={similar.map((p) => rowItem(p))} className={styles.similarRows} />
        </section>
      )}
    </Container>
  );
}
