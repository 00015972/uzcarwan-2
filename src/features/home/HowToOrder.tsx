import { Container } from "@/components/ui/Container";

import styles from "./HowToOrder.module.css";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  { title: "Tanlang", text: "Bo'yoq turini, rangini va hajmini tanlang yoki kalkulyatorda kerakli miqdorini hisoblang." },
  { title: "Savatga qo'shing", text: "Nechta banka yoki chelak kerakligini kiriting. Kalkulyator natijasi bir bosishda savatga tushadi." },
  { title: "Rasmiylashtiring", text: "Ism, telefon va manzilni yozing yoki uyingizni xaritada belgilang." },
  { title: "Qo'ng'iroqni kuting", text: "Do'kon buyurtmani tekshiradi, yetkazib berish narxi va vaqtini telefonda kelishadi." },
];

export function HowToOrder({ index }: { index: string }) {
  return (
    <Container className={styles.section}>
      <SectionHeading index={index} title="Qanday buyurtma beriladi" />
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
