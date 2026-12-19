"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CarFront,
  Scale,
  CalendarDays,
  ReceiptText,
} from "lucide-react";
import { useSwipe } from "./gestures";
import styles from "./hero.module.css";

type Slide = {
  id: string;
  photo: string;
  name: string;
  title: string;
  description: string;
  summary: string;
  facts: string[][];
};
const slides: Slide[] = [
  {
    id: "land-cruiser",
    photo: "landscape",
    summary: "استعلام هزینهٔ تحویل و شرایط پلاک منطقه آزاد اردبیل",
    name: "Toyota Land Cruiser",
    title: "تویوتا لندکروزر",
    description:
      "گروه حضرتی پیش از سفارش، هزینهٔ تحویل و امکان دریافت پلاک منطقه آزاد اردبیل را بررسی می‌کند.",
    facts: [
      ["سری", "۳۰۰"],
      ["ساختار", "شاسی مستقل"],
      ["انتقال قدرت", "چهار چرخ محرک"],
    ],
  },
  {
    id: "fh-aero",
    photo: "volvo",
    summary: "مشاورهٔ خرید کشنده متناسب با بار و مسیر ناوگان",
    name: "Volvo FH Aero",
    title: "ولوو اف‌اچ آئرو",
    description:
      "کارشناسان حضرتی برای سفارش کشنده‌های ولوو، نوع بار و مسیر ناوگان شما را مبنا قرار می‌دهند.",
    facts: [
      ["کلاس", "کشنده"],
      ["کاربری", "بین‌شهری"],
      ["طراحی کابین", "آیرودینامیک"],
    ],
  },
  {
    id: "outlander",
    photo: "mitsu",
    summary: "مقایسهٔ تیپ‌ها و شرایط خرید در مناطق آزاد",
    name: "Mitsubishi Outlander",
    title: "میتسوبیشی اوتلندر",
    description:
      "در نمایشگاه حضرتی اردبیل، تیپ‌های اوتلندر و شرایط خرید خودروهای مناطق آزاد را مقایسه کنید.",
    facts: [
      ["بدنه", "کراس‌اوور"],
      ["کاربری", "شهری و سفر"],
      ["ظرفیت بسته به تیپ", "۵ یا ۷ نفر"],
    ],
  },
];
const mobileSrc = (s: Slide) => "/images/" + s.id + "-mobile.webp";
const src = (s: Slide) => "/images/" + s.photo + ".webp";
export function Hero({ activeIds }: { activeIds: string[] }) {
  const available = slides.filter((s) => activeIds.includes(s.id));
  const [selected, setSelected] = useState("");
  const n = Math.max(
    0,
    available.findIndex((s) => s.id === selected),
  );
  const move = (step: number) => {
    if (available.length > 1)
      setSelected(
        available[(n + step + available.length) % available.length].id,
      );
  };
  const swipe = useSwipe((dir) => move(-dir));
  if (!available.length)
    return (
      <section className={styles.fallback}>
        <h1>خودروهای منطقه آزاد اردبیل</h1>
        <Link href="/inquiry?topic=2">
          درخواست تأمین خودرو <ArrowLeft />
        </Link>
      </section>
    );
  const slide = available[n];
  const inquiry = "/inquiry?car=" + slide.id;
  const links = [
    { href: "/cars", text: "مشاهده مدل‌ها", Icon: CarFront },
    {
      href: "/compare?models=" + slide.id,
      text: "مقایسه خودروها",
      Icon: Scale,
    },
    { href: inquiry + "&topic=1", text: "استعلام قیمت", Icon: ReceiptText },
    { href: inquiry + "&topic=3", text: "درخواست بازدید", Icon: CalendarDays },
  ];
  return (
    <>
      <section
        className={styles.stage + " slide" + n}
        aria-label="معرفی خودروها"
        aria-roledescription="اسلایدشو"
        {...swipe}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className={styles.scene}>
          {available.map((s, i) => (
            <div
              key={s.id}
              className={styles.frame}
              data-active={i === n}
              data-model={s.id}
              aria-hidden={i !== n}
            >
              <picture>
                <source media="(max-width: 800px)" srcSet={mobileSrc(s)} />
                <img
                  alt={s.name}
                  src={src(s)}
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              </picture>
            </div>
          ))}
        </div>
        <div className={"wrap " + styles.inner}>
          <div className={styles.copy} aria-live="polite">
            <div key={slide.id} className={styles.story}>
              <small lang="en" dir="ltr">
                <span className={styles.desktopOnly}>HAZRATI GROUP</span>
                <span className={styles.mobileOnly}>{slide.name}</span>
              </small>
              <h1>{slide.title}</h1>
              <p>
                <span className={styles.desktopOnly}>{slide.description}</span>
                <span className={styles.mobileOnly}>{slide.summary}</span>
              </p>
              <dl>
                {slide.facts.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={styles.actions}>
              <Link
                className="btn primary"
                href={"/cars/" + slide.id}
                aria-label={"مشخصات " + slide.name}
              >
                مشخصات خودرو <ArrowLeft size={17} />
              </Link>
              <Link className="btn ghost" href={inquiry}>
                درخواست مشاوره
              </Link>
            </div>
          </div>
          {available.length > 1 && (
            <div className={styles.picker} dir="ltr">
              <button aria-label="تصویر قبلی" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              {available.map((s) => (
                <button
                  key={s.id}
                  aria-label={s.name}
                  aria-pressed={slide === s}
                  onClick={() => setSelected(s.id)}
                >
                  <picture>
                    <source media="(max-width: 800px)" srcSet={mobileSrc(s)} />
                    <img src={src(s)} alt="" />
                  </picture>
                </button>
              ))}
              <button aria-label="تصویر بعدی" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </section>
      <nav aria-label="دسترسی سریع خودرو" className={styles.shortcuts}>
        <div className="wrap">
          {links.map(({ href, text, Icon }) => (
            <Link key={text} href={href}>
              <Icon size={21} />
              {text}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
