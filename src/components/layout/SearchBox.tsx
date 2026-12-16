"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";

import { ProductRows } from "@/components/product/ProductRows";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { rowItem } from "@/lib/materials/rows";
import { useCatalog } from "@/lib/storefront/CatalogProvider";
import { departmentOf, searchProducts, searchSuggestions } from "@/lib/storefront/search";

import styles from "./SearchBox.module.css";

/**
 * Search as you type, in Latin or Cyrillic. In the header the results drop
 * down under the field; `screen` is the phone's full search screen, where
 * they fill the page. Enter opens all of them in the catalog.
 */
export function SearchBox({ screen = false, onNavigate }: { screen?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const { products, status, load } = useCatalog();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const typed = query.trim();
  const trimmed = useDeferredValue(typed);
  const { found, department, similar } = useMemo(() => {
    const found = trimmed ? searchProducts(products, trimmed) : [];
    return { found, department: departmentOf(found), similar: trimmed && !found.length ? searchSuggestions(trimmed, products, 6) : [] };
  }, [products, trimmed]);

  const limit = screen ? 30 : 6;
  const items = useMemo(() => (found.length ? found : similar).slice(0, limit).map((p) => rowItem(p)), [found, similar, limit]);
  const allHref = typed ? `/catalog?q=${encodeURIComponent(typed)}` : "/catalog";

  const leave = () => {
    setOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
  };

  return (
    <form
      role="search"
      className={`${styles.form} ${screen ? styles.screen : ""}`}
      onSubmit={(event) => {
        event.preventDefault();
        router.push(allHref);
        leave();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && !screen) {
          setOpen(false);
          inputRef.current?.focus();
        }
      }}
    >
      <div className={styles.field}>
        <Search size={20} className={styles.icon} aria-hidden />
        <input
          ref={inputRef}
          data-autofocus={screen ? "" : undefined}
          className={styles.input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={screen ? "Masalan: kabel 2x2,5" : "Mix, kabel, gipsokarton yoki artikul"}
          aria-label="Qidirish"
          aria-controls={panelId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            load();
          }}
          onFocus={() => {
            setOpen(true);
            load();
          }}
        />
        {query && (
          <button
            type="button"
            className={styles.clear}
            aria-label="Tozalash"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </div>

      {(screen || open) && typed && (
        <div id={panelId} className={styles.panel}>
          {status === "failed" ? (
            <p className={styles.note}>Katalog yuklanmadi. Enter bosing: natijalar alohida sahifada ochiladi.</p>
          ) : status !== "ready" ? (
            <p className={styles.note} aria-live="polite">
              Qidirilmoqda...
            </p>
          ) : (
            <>
              {department && (
                <Link href={`/catalog?d=${department.id}`} className={styles.department} onClick={leave}>
                  <DepartmentIcon id={department.id} size={28} />
                  {department.title} bo‘limi
                </Link>
              )}
              <p className={styles.note} aria-live="polite">
                {found.length ? `${found.length} ta mahsulot topildi` : similar.length ? "Aniq mos kelmadi. Balki shular:" : "Hech narsa topilmadi"}
              </p>
              <ProductRows items={items} onNavigate={leave} className={styles.rows} />
              {found.length > limit && (
                <Link href={allHref} className={styles.all} onClick={leave}>
                  Barchasi, {found.length} ta
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </form>
  );
}
