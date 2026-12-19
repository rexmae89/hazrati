"use client";
import { Choose, Favorite } from "./selection";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSwipe } from "./gestures";
import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowUpLeft,
  ArrowRight,
  Maximize2,
  X,
  Search,
  CarFront,
  Truck,
  SlidersHorizontal,
} from "lucide-react";
import { modelSearch, norm } from "../lib/search";
import { Car, fa } from "../lib/data";
export function Card({ c }: { c: Car }) {
  return (
    <article className="card model">
      <Link className="cardMain" href={"/cars/" + c.id}>
        <div className="carimg">
          <img src={c.photo} alt="" loading="lazy" />
        </div>
        <div className="cartext">
          <div>
            <small dir="ltr">{c.en}</small>
            <h3>{c.name}</h3>
          </div>
          <ArrowUpLeft size={22} />
        </div>
      </Link>
      <Favorite car={c} />
      <div className="tags">
        <span>
          {c.heavy ? <Truck size={18} /> : <CarFront size={18} />}
          {c.body} {fa(c.year)}
        </span>
        <span>
          {c.price && c.status !== "تحویل‌شده"
            ? fa(c.price) + " تومان"
            : c.status}
        </span>
        {c.status !== "تحویل‌شده" && <Choose car={c} />}
      </div>
    </article>
  );
}
// App Router updates search params in a transition. A controlled input needs
// the current value synchronously, including while a previous update is pending.
function subscribeFilters(notify: () => void) {
  window.addEventListener("hazrati:filters", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hazrati:filters", notify);
    window.removeEventListener("popstate", notify);
  };
}
const currentSearch = () => window.location.search;

export function Catalog({
  list,
  home = false,
}: {
  list: Car[];
  home?: boolean;
}) {
  const route = useSearchParams();
  // Same-page Link navigation updates the URL at commit without a popstate event.
  useEffect(() => {
    if (!home) window.dispatchEvent(new Event("hazrati:filters"));
  }, [route, home]);
  const search = useSyncExternalStore(subscribeFilters, currentSearch, () =>
    route.toString(),
  );
  const params = new URLSearchParams(search);
  const [homeGroup, selectHome] = useState("all");
  const group = home ? homeGroup : params.get("type") || "all";
  const read = (key: string) => (home ? "" : params.get(key) || "");
  const [brand, status, market, q, year, ceiling] = [
    "brand",
    "status",
    "market",
    "q",
    "year",
    "max",
  ].map(read);
  function update(key: string, value: string, reset = false) {
    if (home) {
      selectHome(value);
      return;
    }
    const url = new URL(location.href);
    if (reset)
      for (const k of ["type", "brand", "status", "year", "market", "q", "max"])
        url.searchParams.delete(k);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("hazrati:filters"));
  }
  const amount = (text: string) => Number(norm(text).replace(/[,،٬]/g, ""));
  const available = list.filter(
    (c) =>
      c.status !== "تحویل‌شده" &&
      (!["heavy", "light"].includes(group) || (group === "heavy") === c.heavy),
  );
  const matches = modelSearch(q);
  const results = available.filter(
    (c) =>
      (!ceiling ||
        (amount(c.price) > 0 && amount(c.price) <= amount(ceiling))) &&
      (!brand || brand === c.brand) &&
      (!year || year === c.year) &&
      (!market || market === c.market) &&
      (!status || status === c.status) &&
      matches(c),
  );
  function filter(
    key: "brand" | "year" | "market" | "status",
    value: string,

    label: string,
  ) {
    const opts = Array.from(
      new Set(available.map((c) => c[key]).filter(Boolean)),
    );
    return (
      opts.length > 0 && (
        <select
          aria-label={label}
          value={value}
          onChange={(e) => update(key, e.target.value)}
        >
          <option value="">{label}</option>
          {opts.map((v) => (
            <option key={v} value={v}>
              {fa(v)}
            </option>
          ))}
        </select>
      )
    );
  }
  return (
    <section id="catalog" className={"wrap catalog " + (home ? "" : "full")}>
      <div className="sectionTop">
        {home ? <h2>خودروهای منتخب</h2> : <h1>فهرست خودروها</h1>}
        <div className="tabs">
          {[
            ["all", "همه"],
            ["light", "سواری"],
            ["heavy", "سنگین"],
          ].map(([key, title]) => (
            <button
              key={key}
              aria-pressed={group === key}
              onClick={() => update("type", key, true)}
            >
              {key === "heavy" ? (
                <Truck size={18} />
              ) : key === "light" ? (
                <CarFront size={18} />
              ) : null}
              {title}
            </button>
          ))}
        </div>
        {home ? (
          <Link className="more" href={"/cars?type=" + group}>
            مشاهده همه خودروها <ArrowLeft size={19} />
          </Link>
        ) : (
          <Link
            className="more"
            href={
              group === "light" || group === "heavy"
                ? "/guide?type=" + group
                : "/guide"
            }
          >
            راهنمای انتخاب <ArrowLeft size={19} />
          </Link>
        )}
      </div>
      {!home && (
        <div className="filters">
          <label>
            <Search size={20} />
            <input
              aria-label="جستجوی خودرو"
              placeholder="نام، برند یا مدل خودرو"
              value={q}
              onChange={(e) => update("q", e.target.value)}
            />
          </label>
          {available.some((c) => amount(c.price) > 0) && (
            <label>
              <input
                inputMode="numeric"
                aria-label="حداکثر قیمت به تومان"
                placeholder="حداکثر قیمت به تومان"
                value={ceiling}
                onChange={(e) => update("max", e.target.value)}
              />
            </label>
          )}
          {filter("brand", brand, "همه برندها")}
          {filter("status", status, "وضعیت عرضه")}
          {filter("year", year, "سال ساخت")}
          {filter("market", market, "نوع عرضه")}
          <button onClick={() => update("type", "all", true)}>
            <SlidersHorizontal size={17} /> پاک کردن فیلترها
          </button>
        </div>
      )}
      {market === "مناطق آزاد" && (
        <p>
          این مدل‌ها برای استعلام معرفی شده‌اند. موجودی نمایشگاه و امکان دریافت
          پلاک منطقه آزاد اردبیل برای هر خودرو جداگانه بررسی می‌شود.
        </p>
      )}
      {!home && (
        <div className="resultMeta">
          <span role="status">{fa(results.length)} خودرو</span>
          <Link href="/compare">
            مقایسه خودروها <ArrowLeft size={16} />
          </Link>
        </div>
      )}
      <div className="grid">
        {(home ? results.slice(0, 3) : results).map((c) => (
          <Card c={c} key={c.id} />
        ))}
      </div>
      {!results.length && (
        <div className="empty">
          مدلی با این مشخصات پیدا نشد.{" "}
          <Link href="/inquiry?topic=2">درخواست تأمین خودرو</Link>
        </div>
      )}
      {home && (
        <div className="findModel">
          <span>برای انتخاب مدل، از نوع کاربری شروع کنید.</span>
          <Link href={group === "all" ? "/guide" : "/guide?type=" + group}>
            راهنمای انتخاب خودرو <ArrowLeft size={17} />
          </Link>
        </div>
      )}
      {!home && results.length > 0 && (
        <div className="catalogEnd">
          <p>
            تصاویر برای معرفی مدل‌ها هستند. قیمت و امکان عرضه هر تیپ را پیش از
            خرید استعلام کنید.
          </p>
          <Link className="more" href="/inquiry?topic=2">
            درخواست تأمین مدل دیگر <ArrowLeft size={17} />
          </Link>
        </div>
      )}
    </section>
  );
}
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, set] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = (step: number) =>
    set((i) => (i + step + photos.length) % photos.length);
  const swipe = useSwipe(move);
  const arrows = photos.length > 1 && (
    <div className="switch">
      <button aria-label="تصویر قبل" onClick={() => move(-1)}>
        <ArrowRight />
      </button>
      <bdi dir="ltr" aria-live="polite">
        {fa(index + 1)} / {fa(photos.length)}
      </bdi>
      <button aria-label="تصویر بعد" onClick={() => move(1)}>
        <ArrowLeft />
      </button>
    </div>
  );
  return (
    <div className="photoSet">
      <div className="gallery">
        <button
          className="zoom"
          aria-label="بزرگ‌نمایی عکس"
          onClick={() => dialog.current?.showModal()}
          {...swipe}
        >
          <img
            key={photos[index]}
            src={photos[index]}
            alt={name}
            fetchPriority="high"
          />
          <Maximize2 size={20} />
        </button>
      </div>
      {photos.length > 1 && (
        <div className="galleryNav">
          <div className="thumbs">
            {photos.map((src, i) => (
              <button
                key={src}
                aria-label={"نمای " + fa(i + 1)}
                aria-pressed={i === index}
                onClick={() => set(i)}
              >
                <img alt="" src={src} />
              </button>
            ))}
          </div>
          {arrows}
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={"تصاویر " + name}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(1);
          if (e.key === "ArrowRight") move(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button
          className="exitPhoto"
          aria-label="بستن گالری"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <img key={photos[index]} src={photos[index]} alt={name} {...swipe} />
        {arrows}
      </dialog>
    </div>
  );
}
