import styles from "./HowToOrder.module.css";
import { Section } from "./Section";

const STEPS = [
  { title: "Mahsulot va miqdorini tanlang", text: "Kilogramm, metr yoki dona: har bir mahsulot o‘z birligida sotiladi." },
  { title: "Manzilni belgilang", text: "Xaritada yetkazish joyini ko‘rsating yoki o‘zingiz olib keting." },
  { title: "Buyurtmani yuboring", text: "To‘lov naqd yoki karta orqali." },
];

export function HowToOrder() {
  return (
    <Section title="Qanday buyurtma beriladi">
      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <h3 className={styles.title}>
              {i + 1}. {step.title}
            </h3>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
