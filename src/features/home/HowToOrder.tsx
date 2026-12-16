import { Container } from "@/components/ui/Container";

import styles from "./HowToOrder.module.css";
import { SectionHead } from "./SectionHead";

const STEPS = [
  { title: "Tanlang", text: "Kilogramm, metr yoki dona: har bir mahsulot o‘z birligida sotiladi." },
  { title: "Savatga qo‘shing", text: "Miqdorini kiriting. Savat shu qurilmada saqlanib turadi." },
  { title: "Rasmiylashtiring", text: "Xaritada manzilni belgilang yoki o‘zingiz olib keting. To‘lov naqd yoki karta orqali." },
  { title: "Qo‘ng‘iroqni kuting", text: "Do‘kon buyurtmani tasdiqlash uchun siz bilan bog‘lanadi." },
];

export function HowToOrder({ number }: { number: number }) {
  return (
    <Container className={styles.section}>
      <SectionHead number={number} title="Qanday buyurtma beriladi" />
      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.number} aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className={styles.title}>{step.title}</h3>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </Container>
  );
}
