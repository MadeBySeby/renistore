import { MajaLogo } from "../logo";
import { questions } from "../questions";
import styles from "./faq.module.css";

export const metadata = {
  title: "მაჯა · ფასი, ჩამოსვლის ვადა და შეკვეთა",
  description: "როგორ შევუკვეთო საათი და რა ვადაში ჩამოვა?",
};

export default async function FAQ({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string | string[] }>;
}) {
  const { topic } = await searchParams;
  const selected = questions.find((q) => q.topic === topic) ?? questions[0];
  return (
    <main lang="ka" className={styles.page}>
      <div className={styles.sheet}>
        <div className={styles.mast}>
          <MajaLogo />
          <a href="https://www.instagram.com/maja_georgia/" rel="noreferrer">
            @maja_georgia
          </a>
        </div>
        <div className={styles.hero}>
          <h1>
            საათის
            <br />
            შეკვეთა
          </h1>
          <svg
            className={styles.dial}
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="97"
              stroke="currentColor"
              strokeWidth=".7"
            />
            {Array.from({ length: 60 }, (_, n) => (
              <path
                key={n}
                transform={"rotate(" + n * 6 + " 100 100)"}
                d={n % 5 ? "M100 10v5" : "M100 10v16"}
                stroke="currentColor"
                strokeWidth={n % 5 ? 1 : 4}
              />
            ))}
            <path
              d="M56 74L100 100L157 66"
              stroke="currentColor"
              strokeWidth="6"
            />
            <path d="M92 117L134 24" stroke="#ff6445" strokeWidth="2" />
            <circle cx="100" cy="100" r="4" fill="#ff6445" />
          </svg>
        </div>
        <div className={styles.list}>
          {questions.map(({ topic: key, title, answer }, i) => (
            <details name="question" key={key} open={selected.topic === key}>
              <summary>
                <span aria-hidden="true">0{i + 1}</span>
                {title}
                <i aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <a
          className={styles.chat}
          href="https://ig.me/m/maja_georgia"
          rel="noreferrer"
        >
          მოგვწერეთ Instagram-ზე
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 20 20 4M5 4h15v15" />
          </svg>
        </a>
      </div>
    </main>
  );
}
