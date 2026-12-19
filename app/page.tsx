import { Reading } from "./buying/reading";
import { Hero } from "./hero";
import { Catalog } from "./catalog";
import { cars } from "../lib/db";
import { Reports, Questions, ContactStrip, Services } from "./sections";
export default function Home() {
  const list = cars();
  return (
    <>
      <Hero
        activeIds={list
          .filter((c) => c.status !== "تحویل‌شده")
          .map((c) => c.id)}
      />
      <Catalog list={list} home />
      <Services short />
      <Reports />
      <Reading />
      <Questions short />
      <ContactStrip />
    </>
  );
}
