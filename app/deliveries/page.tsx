import { ContactStrip, reportList } from "../sections";
import { cars } from "../../lib/db";
import { Card } from "../catalog";
import Archive from "./archive";
import styles from "./archive.module.css";
export const metadata = {
  title: "گزارش تأمین و تحویل",
  description:
    "گزارش‌های نمایشگاه حضرتی اردبیل از بارگیری کشنده‌ها، فروش و تحویل خودروهای سواری.",
};
export default function Page() {
  const history = cars().filter((c) => c.status === "تحویل‌شده");
  const list = reportList();
  return (
    <>
      <section className="wrap page">
        <div className={styles.intro}>
          <h1>گالری تأمین و تحویل</h1>
          <p>
            {list.length
              ? "گزارش‌های نمایشگاه حضرتی را از بارگیری تا تحویل ببینید. برای اطلاع از موجودی امروز، وضعیت مدل مورد نظرتان را استعلام کنید."
              : "هنوز گزارشی منتشر نشده است."}
          </p>
        </div>
        <Archive items={list} />
      </section>
      {history.length > 0 && (
        <section className="page wrap related">
          <div className="sectionTop">
            <h2>خودروهای تحویل‌شده</h2>
          </div>
          <div className="grid">
            {history.map((c) => (
              <Card key={c.id} c={c} />
            ))}
          </div>
        </section>
      )}
      <ContactStrip />
    </>
  );
}
