import { SetupNotice } from "@/components/layout/SetupNotice";
import { Container } from "@/components/ui/Container";
import { Departments } from "@/features/home/Departments";
import { Hero } from "@/features/home/Hero";
import { HowToOrder } from "@/features/home/HowToOrder";
import { Section } from "@/features/home/Section";
import { Shelf } from "@/features/home/Shelf";
import { CableCard, NailCard, ShadeCard } from "@/features/home/SizeShowcase";
import { getCustomerCode } from "@/lib/customer/session";
import { rowItem } from "@/lib/materials/rows";
import { cableGroups, enamelShades, nailSizes, renovationLists } from "@/lib/materials/showcase";
import { getCatalogView } from "@/lib/storefront/store";

import styles from "./page.module.css";

export default async function HomePage() {
  const { products, departments, configured, reason } = await getCatalogView(await getCustomerCode());
  if (!configured) {
    return (
      <Container>
        <SetupNotice reason={reason} />
      </Container>
    );
  }

  const nails = nailSizes(products);
  const cables = cableGroups(products);
  const shades = enamelShades(products);
  const lists = renovationLists(products);

  return (
    <>
      <Hero total={products.length} dune={departments.length > 0} />
      {departments.length > 0 && <Departments departments={departments} />}

      {(nails || cables || shades) && (
        <Section
          title="O‘lchamini ko‘rib tanlang"
          lead={nails && cables ? "Mixlar va kabel kesimlari bir-biriga nisbatan haqiqiy o‘lchamda chizilgan." : undefined}
        >
          <div className={styles.showcase}>
            {nails && <NailCard sizes={nails.map(({ mm, product }) => ({ mm, item: rowItem(product) }))} />}
            <div className={styles.pair}>
              {cables && <CableCard groups={cables.map((g) => ({ ...g, sizes: g.sizes.map(({ product, ...size }) => ({ ...size, item: rowItem(product) })) }))} />}
              {shades && <ShadeCard shades={shades.map(({ color, product }) => ({ ...color, item: rowItem(product) }))} />}
            </div>
          </div>
        </Section>
      )}

      {lists.length > 0 && (
        <Section title="Ta’mirga kerak bo‘ladiganlar" href="/catalog" linkLabel="Butun katalog">
          <div className={styles.shelves}>
            {lists.map((list) => (
              <Shelf key={list.department} department={departments.find((d) => d.id === list.department)!} products={list.products} />
            ))}
          </div>
        </Section>
      )}

      <HowToOrder />
    </>
  );
}
