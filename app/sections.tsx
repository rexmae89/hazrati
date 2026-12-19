import Link from "next/link";
import { ArrowLeft, Plus, ChevronLeft } from "lucide-react";
import { services, faq } from "../lib/data";
import Archive from "./deliveries/archive";
import styles from "./deliveries/archive.module.css";
import { reports, cars, setting } from "../lib/db";
export function Services({ short = false }) {
  if (short)
    return (
      <section className="journey">
        <div className="wrap">
          <article>
            <div className="sectionTop">
              <h2>از انتخاب تا تحویل</h2>
              <Link className="more" href="/services">
                همه خدمات <ArrowLeft size={17} />
              </Link>
            </div>
            {services.map(([title, text], i) => (
              <details key={title} name="journey" open={i === 0}>
                <summary>
                  <small>0{i + 1}</small>
                  {title}
                  <Plus size={19} />
                </summary>
                <p>{setting("service" + i, text)}</p>
                <Link
                  className="more"
                  href={
                    i === 0 ? "/guide" : "/inquiry?topic=" + [0, 2, 3, 4][i]
                  }
                >
                  {i === 0 ? "راهنمای انتخاب خودرو" : "ثبت درخواست"}{" "}
                  <ChevronLeft size={16} />
                </Link>
              </details>
            ))}
          </article>
          <img alt="" loading="lazy" src="/images/interior.webp" />
        </div>
      </section>
    );
  return (
    <section className="services">
      <div className="wrap page">
        <div className="sectionTop">
          <h1>خدمات گروه حضرتی</h1>
          <Link className="more" href="/inquiry">
            درخواست مشاوره <ArrowLeft size={18} />
          </Link>
        </div>
        <div className="steps">
          {services.map(([title, text], i) => (
            <article key={title} id={i === 3 ? "after" : undefined}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{setting("service" + i, text)}</p>

              <Link className="more" href={"/inquiry?topic=" + [0, 2, 3, 4][i]}>
                ثبت درخواست <ChevronLeft size={18} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function reportList() {
  const active = cars().filter((c) => c.status !== "تحویل‌شده");
  return reports().map((item) => ({
    ...item,
    carId: active.find((c) => c.id === item.carId)?.id,
  }));
}
export function Reports() {
  const list = reportList();
  if (!list.length) return null;
  return (
    <section className={"wrap page " + styles.summary}>
      <div>
        <h2>گزارش تأمین و تحویل</h2>
        <p>از محوطه بارگیری کشنده‌ها تا لحظه تحویل خودرو در نمایشگاه اردبیل</p>
        <Link href="/deliveries" className="more">
          همه گزارش‌ها <ArrowLeft size={17} />
        </Link>
      </div>
      <Archive items={list.slice(0, 3)} compact />
    </section>
  );
}
export function Questions({ short = false }) {
  return (
    <section id="faq" className="wrap page questions">
      <div>
        <h2>پرسش‌های متداول</h2>
        <Link className="more" href={short ? "/guide" : "/contact"}>
          {short ? "راهنمای انتخاب خودرو" : "ارتباط با ما"}{" "}
          <ArrowLeft size={18} />
        </Link>
      </div>
      <div>
        {faq.slice(0, short ? 4 : faq.length).map(([q, a], i) => (
          <details key={q}>
            <summary>
              {q}
              <Plus size={19} />
            </summary>
            <p>{setting("faq" + i, a)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function ContactStrip() {
  return (
    <aside className="strip">
      <div className="wrap">
        <h2>برای انتخاب خودرو مشاوره می‌خواهید؟</h2>
        <Link href="/inquiry" className="btn dark">
          درخواست مشاوره <ArrowLeft size={20} />
        </Link>
      </div>
    </aside>
  );
}
