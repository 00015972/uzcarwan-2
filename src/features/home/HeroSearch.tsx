"use client";

import { Search } from "lucide-react";

import { useShopUi } from "@/components/layout/ShopUi";

/** The phone home page's search field: a button that opens the search screen. */
export function HeroSearch({ className }: { className?: string }) {
  const { open } = useShopUi();
  return (
    <button type="button" className={className} onClick={() => open("search")} aria-haspopup="dialog">
      <Search size={20} aria-hidden />
      Masalan: kabel 2x2,5
    </button>
  );
}
