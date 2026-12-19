"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
} from "lucide-react";
import { fa, type ReportData } from "../../lib/data";
import { useSwipe } from "../gestures";
import styles from "./archive.module.css";
type Filter = "all" | "light" | "heavy";
const categories: Record<Filter, string> = {
  all: "همه گزارش‌ها",
  light: "سواری",
  heavy: "سنگین",
};

function Poster({ item }: { item: ReportData }) {
  return item.cover ? (
    <img src={item.cover} alt="" loading="lazy" />
  ) : (
    <span className={styles.placeholder}>
      <img src="/mark.svg" alt="" />
      <Play size={35} />
      <span>گزارش نمایشگاه</span>
    </span>
  );
}
export default function Archive({
  items,
  compact = false,
}: {
  items: ReportData[];
  compact?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [index, setIndex] = useState(0);
  const [play, setPlay] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const list =
    filter === "all" ? items : items.filter((i) => i.type === filter);
  const item = list[index] ?? list[0];
  const shortcode = item?.url.match(
    /^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel|tv)\/([\w-]+)(?:\/|\?|$)/,
  )?.[1];
  function select(i: number) {
    setPlay(false);
    setIndex((i + list.length) % list.length);
  }
  const swipe = useSwipe((dir) => select(index + dir));
  if (!item) return null;
  return (
    <>
      {!compact && items.some((i) => i.type) && (
        <div
          className={styles.filters}
          role="group"
          aria-label="فیلتر گزارش‌ها"
        >
          {(Object.keys(categories) as Filter[])
            .filter((key) => key === "all" || items.some((d) => d.type === key))
            .map((key) => (
              <button
                key={key}
                aria-pressed={key === filter}
                onClick={() => {
                  setFilter(key);
                  setIndex(0);
                }}
              >
                {categories[key]}
              </button>
            ))}
          <span role="status">{fa(list.length)} گزارش</span>
        </div>
      )}
      <div
        className={
          "archiveGrid " + styles.grid + (compact ? " " + styles.compact : "")
        }
      >
        {list.map((d, i) => (
          <button
            type="button"
            className={styles.post}
            key={d.url + i}
            aria-haspopup="dialog"
            aria-label={"نمایش گزارش " + d.name + "، " + d.note}
            onClick={() => {
              select(i);
              dialog.current?.showModal();
            }}
          >
            <span className={styles.poster}>
              <Poster item={d} />
            </span>
            <span className={styles.caption}>
              {d.name}
              <ArrowUpLeft size={20} />
            </span>
            <span className={styles.note}>{d.note}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label="گالری تأمین و تحویل"
        onClose={() => setPlay(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") select(index + 1);
          if (e.key === "ArrowRight") select(index - 1);
        }}
      >
        <div>
          <div className={styles.viewerBar}>
            <bdi dir="ltr" aria-live="polite">
              {fa(index + 1)} / {fa(list.length)}
            </bdi>
            {list.length > 1 && (
              <>
                <button
                  aria-label="گزارش قبلی"
                  onClick={() => select(index - 1)}
                >
                  <ChevronRight size={22} />
                </button>
                <button
                  aria-label="گزارش بعدی"
                  onClick={() => select(index + 1)}
                >
                  <ChevronLeft size={22} />
                </button>
              </>
            )}
            <button
              aria-label="بستن گزارش"
              onClick={() => dialog.current?.close()}
            >
              <X size={21} />
            </button>
          </div>
          <div className={styles.content}>
            <div className={styles.media} key={item.url} {...swipe}>
              {play && shortcode ? (
                <iframe
                  title={"پست اینستاگرام " + item.name}
                  src={"https://www.instagram.com/p/" + shortcode + "/embed/"}
                  allow="fullscreen; encrypted-media; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : shortcode ? (
                <button
                  onClick={() => setPlay(true)}
                  aria-label="بارگذاری پست از اینستاگرام"
                >
                  <Poster item={item} />
                </button>
              ) : (
                <Poster item={item} />
              )}
            </div>
            <div className={styles.copy}>
              <div aria-live="polite">
                <h2>{item.name}</h2>
                <p>{item.note}</p>
              </div>
              {shortcode && (
                <button className="btn primary" onClick={() => setPlay(!play)}>
                  {play ? "بازگشت به کاور" : "نمایش پست در سایت"}
                  {!play && <Play size={16} />}
                </button>
              )}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="more"
              >
                باز کردن در اینستاگرام
                <ArrowUpLeft size={18} />
              </a>
              <p className={styles.notice}>
                پخش ویدئو به دسترسی به اینستاگرام بستگی دارد.
              </p>
              {item.carId && (
                <Link className={styles.model} href={"/cars/" + item.carId}>
                  مشخصات خودرو <ArrowLeft size={18} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
