import { SetupNotice } from "@/components/layout/SetupNotice";
import { Container } from "@/components/ui/Container";
import { CalculatorBand } from "@/features/home/CalculatorBand";
import { Hero } from "@/features/home/Hero";
import { HowToOrder } from "@/features/home/HowToOrder";
import { KindTiles, type KindTile } from "@/features/home/KindTiles";
import { ProductSection } from "@/features/home/ProductSection";
import { BRAND } from "@/config/store";
import { getCustomerCode } from "@/lib/customer/session";
import { isOutOfStock } from "@/lib/materials/options";
import { PAINT_KINDS, packRange, paintInfo } from "@/lib/materials/paint";
import { colorsInCatalog, groupByKind, inStockFirst } from "@/lib/storefront/catalog";
import { isRenderableImageUrl } from "@/lib/storefront/images";
import { getCatalogView, getStore } from "@/lib/storefront/store";
import type { Product } from "@/lib/storefront/types";

/**
 * Representative tins: one per paint type first, then any other lines.
 * Within a type the line with the most sizes in stock leads, shown by its
 * largest pack; a line never shows twice. Used for the type tiles' photos.
 */
function showcase(products: Product[], limit: number): Product[] {
  const withPhoto = products.filter((p) => !isOutOfStock(p) && isRenderableImageUrl(p.image));
  const lines = new Map<string, Product[]>();
  for (const p of withPhoto) lines.set(paintInfo(p).seriesKey, [...(lines.get(paintInfo(p).seriesKey) ?? []), p]);
  const ranked = [...lines.values()].sort((a, b) => b.length - a.length);
  const largest = (line: Product[]) => line.reduce((big, p) => ((paintInfo(p).packKg ?? 0) > (paintInfo(big).packKg ?? 0) ? p : big));

  const picked: Product[][] = [];
  for (const kind of PAINT_KINDS) {
    const line = ranked.find((l) => paintInfo(l[0]).kind === kind.id);
    if (line) picked.push(line);
  }
  for (const line of ranked) if (!picked.includes(line)) picked.push(line);
  return picked.slice(0, limit).map(largest);
}

export default async function HomePage() {
  const customerCode = await getCustomerCode();
  const [store, catalog] = await Promise.all([getStore(), getCatalogView(customerCode)]);

  if (!catalog.configured) {
    return (
      <Container>
        <SetupNotice reason={catalog.reason ?? store.reason} error={catalog.error ?? store.error} />
      </Container>
    );
  }

  const { sections, other } = groupByKind(inStockFirst(catalog.products));
  const tiles: KindTile[] = sections.map(({ kind, items }) => ({
    kind,
    count: items.length,
    image: showcase(items, 1)[0]?.image ?? items.find((p) => isRenderableImageUrl(p.image))?.image ?? "",
    packs: packRange(items),
  }));
  // Sections are numbered 01, 02... in the order they render.
  let count = 0;
  const nextIndex = () => String(++count).padStart(2, "0");

  return (
    <>
      <Hero
        storeName={BRAND.name}
        productCount={catalog.products.length}
        colors={colorsInCatalog(catalog.products)}
        packRange={packRange(catalog.products)}
        dune={tiles.length > 0}
      />
      {/* The gold paint-type band continues the hero's dune, so it comes straight after it. */}
      {tiles.length > 0 && <KindTiles tiles={tiles} index={nextIndex()} />}
      {catalog.topProducts.length > 0 && <ProductSection index={nextIndex()} title="Ko'p sotilganlar" products={catalog.topProducts.slice(0, 8)} />}
      {sections.map(({ kind, items }) => (
        <ProductSection key={kind.id} index={nextIndex()} title={kind.title} href={`/catalog?kind=${kind.id}`} products={items.slice(0, 8)} showKind={false} />
      ))}
      {other.length > 0 && <ProductSection index={nextIndex()} title="Boshqa mahsulotlar" href="/catalog" products={other.slice(0, 8)} />}
      <CalculatorBand index={nextIndex()} kinds={PAINT_KINDS} />
      <HowToOrder index={nextIndex()} />
    </>
  );
}
