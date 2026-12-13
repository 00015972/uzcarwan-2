import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { STORE_CONTACT, telHref } from "@/config/store";
import type { DepartmentSummary } from "@/lib/storefront/catalog";

import styles from "./Footer.module.css";
import { Logo } from "./Logo";

export function Footer({ storeName, organization, departments }: { storeName: string; organization: string; departments: DepartmentSummary[] }) {
  const { phones, address, landmark, hours, deliveryArea } = STORE_CONTACT;
  const hasContact = phones.length > 0 || address || hours;
  // The ERP's name is only worth adding when it says something the shop name doesn't.
  const [shop, org] = [storeName.toUpperCase(), organization.toUpperCase()];
  const showOrganization = org !== "" && !org.includes(shop) && !shop.includes(org);

  return (
    <footer className={styles.footer}>
      <div className={styles.tape} aria-hidden />
      <Container className={styles.grid}>
        <div className={styles.about}>
          <p className={styles.name}>
            <Logo height={96} blend />
          </p>
          <p className={styles.text}>
            Qurilish va xo‘jalik mollari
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

        {departments.length > 0 && (
          <div>
            <p className={styles.heading}>Bo‘limlar</p>
            <ul className={styles.departments}>
              {departments.map((d) => (
                <li key={d.id}>
                  <Link href={`/catalog?d=${d.id}`}>{d.title}</Link>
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
              <Link href="/calculator">Bo‘yoq kalkulyatori</Link>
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
          {showOrganization ? ` · ${organization}` : ""}
        </span>
      </Container>
    </footer>
  );
}
