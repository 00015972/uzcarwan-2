import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import type { PaintKindInfo } from "@/lib/materials/paint";

import styles from "./KindTiles.module.css";
import { SectionHeading } from "./SectionHeading";

export interface KindTile {
  kind: PaintKindInfo;
  count: number;
  /** A photo from the catalog, or "" for none. */
  image: string;
  /** "4–20 kg". */
  packs: string | null;
}

/**
 * The gold band under the hero's dune: one white card per paint type the shop
 * sells, the product photo on the left and the type's name, use and sizes on
 * the right.
 */
export function KindTiles({ tiles, index }: { tiles: KindTile[]; index: string }) {
  return (
    <section className={styles.band}>
      <Container>
        <SectionHeading index={index} title="Bo'yoq turlari" href="/catalog" linkLabel="Katalog" onGold />
        <ul className={`${styles.grid} ${styles[`n${Math.min(tiles.length, 3)}`]}`}>
          {tiles.map(({ kind, count, image, packs }) => (
            <li key={kind.id}>
              <Link href={`/catalog?kind=${kind.id}`} className={styles.tile}>
                <span className={styles.photo}>
                  <SafeImage src={image} alt="" sizes="112px" />
                </span>
                <span className={styles.label}>
                  <span className={styles.title}>{kind.title}</span>
                  <span className={styles.use}>{kind.use}</span>
                  <span className={styles.meta}>
                    {count} ta mahsulot{packs ? ` · ${packs}` : ""}
                    <ArrowUpRight size={18} aria-hidden className={styles.arrow} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
