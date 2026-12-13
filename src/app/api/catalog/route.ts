import { NextResponse } from "next/server";

import { getCustomerCode } from "@/lib/customer/session";
import { getCatalogView } from "@/lib/storefront/store";

/**
 * The catalog for the browser: search as you type and the saved cart's stock
 * check. It is fetched when one of them needs it instead of being embedded
 * in every page (1,600 products are about a megabyte of JSON).
 */
export async function GET() {
  const customerCode = await getCustomerCode();
  const catalog = await getCatalogView(customerCode);
  if (!catalog.configured) return NextResponse.json({ error: "Katalog vaqtincha ochilmadi" }, { status: 503 });

  const products = catalog.products.map(({ id, name, sku, category_name, category_parent_name, image, stock_type, stock, in_stock, has_variants, variants, units }) => ({
    id, name, sku, category_name, category_parent_name, image, stock_type, stock, in_stock, has_variants, variants, units,
  }));
  return NextResponse.json(
    { products },
    // A signed-in customer's prices are personal, and never shared or kept.
    { headers: { "Cache-Control": customerCode ? "private, no-store" : "public, max-age=60" } },
  );
}
