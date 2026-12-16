import { SetupNotice } from "@/components/layout/SetupNotice";
import type { CardItem } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/Container";
import { CalcBand } from "@/features/home/CalcBand";
import { Departments } from "@/features/home/Departments";
import { Hero } from "@/features/home/Hero";
import { HowToOrder } from "@/features/home/HowToOrder";
import { ProductShelf } from "@/features/home/ProductShelf";
import { getCustomerCode } from "@/lib/customer/session";
import { placement } from "@/lib/materials/departments";
import { departmentShelves, newArrivals } from "@/lib/materials/home";
import { rowItem } from "@/lib/materials/rows";
import { getCatalogView } from "@/lib/storefront/store";
import type { Product } from "@/lib/storefront/types";

const card = (p: Product): CardItem => ({ ...rowItem(p), department: placement(p).department });

export default async function HomePage() {
  const { products, departments, configured, reason } = await getCatalogView(await getCustomerCode());
  if (!configured) {
    return (
      <Container>
        <SetupNotice reason={reason} />
      </Container>
    );
  }

  const fresh = products.length >= 4 ? newArrivals(products) : [];
  const shelves = departmentShelves(products, departments, { skip: fresh.slice(0, 4) });

  // Sections are numbered in the order they show, whichever are left out.
  let n = 0;
  const next = () => ++n;

  return (
    <>
      <Hero departments={departments.length} />
      {departments.length > 0 && <Departments number={next()} departments={departments} />}
      {fresh.length > 0 && <ProductShelf band number={next()} title="Yangi kelganlar" href="/catalog" tag="Yangi" items={fresh.map(card)} />}
      {shelves.map(({ department, products: list }) => (
        <ProductShelf key={department.id} number={next()} title={department.title} href={`/catalog?d=${department.id}`} items={list.map(card)} />
      ))}
      <CalcBand number={next()} />
      <HowToOrder number={next()} />
    </>
  );
}
