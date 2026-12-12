import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { STORE_CONTACT, telHref } from "@/config/store";
import type { PaintKindInfo } from "@/lib/materials/paint";

import styles from "./Footer.module.css";
import { Logo } from "./Logo";

export function Footer({ storeName, organization, kinds }: { storeName: string; organization: string; kinds: PaintKindInfo[] }) {
  const { phones, address, landmark, hours, deliveryArea } = STORE_CONTACT;
  const hasContact = phones.length > 0 || address || hours;

  return (
    <footer className={styles.footer}>
      <div className={styles.tape} aria-hidden />
      <Container className={styles.grid}>
        <div className={styles.about}>
          <p className={styles.name}>
            <Logo height={96} blend />
          </p>
          <p className={styles.text}>
            Bo&apos;yoq, emal va laklar onlayn do&apos;koni. Narxlar va qoldiq do&apos;kon tizimidan to&apos;g&apos;ridan-to&apos;g&apos;ri olinadi.
          </p>
          {hasContact && (
            <ul className={styles.contact}>
              {phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className={styles.phone}>
                    {phone}
                  </a>
                </li>
              ))}
              {address && (
                <li>
                  {address}
                  {landmark && <span className={styles.muted}> · {landmark}</span>}
                </li>
              )}
              {hours && <li className={styles.muted}>{hours}</li>}
            </ul>
          )}
        </div>

        {kinds.length > 0 && (
          <div>
            <p className={styles.heading}>Turlari</p>
            <ul className={styles.links}>
              {kinds.map((k) => (
                <li key={k.id}>
                  <Link href={`/catalog?kind=${k.id}`}>{k.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className={styles.heading}>Xaridorlar uchun</p>
          <ul className={styles.links}>
            <li>
              <Link href="/catalog">Katalog</Link>
            </li>
            <li>
              <Link href="/calculator">Bo&apos;yoq kalkulyatori</Link>
            </li>
            <li>
              <Link href="/cart">Savat</Link>
            </li>
            <li>
              <Link href="/account">Mijoz kabineti</Link>
            </li>
          </ul>
        </div>

        {deliveryArea && (
          <div>
            <p className={styles.heading}>Yetkazib berish</p>
            <ul className={styles.terms}>
              <li>Hudud: {deliveryArea}</li>
            </ul>
          </div>
        )}
      </Container>
      <Container className={styles.bottom}>
        <span>
          © {new Date().getFullYear()} {storeName}
          {organization && !organization.toUpperCase().includes(storeName.toUpperCase()) ? ` · ${organization}` : ""}
        </span>
      </Container>
    </footer>
  );
}
