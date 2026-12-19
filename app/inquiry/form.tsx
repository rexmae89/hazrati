"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Phone } from "lucide-react";
import { fa, topics, tel } from "../../lib/data";
import styles from "./form.module.css";
type Option = { id: string; name: string; heavy: boolean; photo: string };
export default function Form({
  cars,
  id = "",
  start = 0,
  initialNote,
  additional = [],
}: {
  cars: Option[];
  id?: string;
  start?: number;
  additional?: string[];
  initialNote: string;
}) {
  const [topic, choose] = useState(start),
    [selected, select] = useState(id),
    [busy, wait] = useState(false),
    [error, setError] = useState(""),
    [code, done] = useState(0);
  const [also, setAlso] = useState(additional);
  const models = [selected, ...also].flatMap((id) =>
    cars.filter((c) => c.id === id),
  );
  const heavy = models.some((c) => c.heavy);
  const phone = (
    <a className="more" href={"tel:" + tel}>
      <Phone size={17} />
      <bdi dir="ltr">۰۴۵ ۳۳۸۱ ۴۰۱۰</bdi>
    </a>
  );
  useEffect(() => {
    if (code) document.getElementById("thanks")?.focus();
  }, [code]);
  if (code)
    return (
      <section
        id="thanks"
        className={"wrap page " + styles.success}
        tabIndex={-1}
      >
        <CheckCircle />
        <h1>درخواست شما ثبت شد</h1>
        <p>
          کد پیگیری شما <b>{fa(code)}</b> است. برای پیگیری تلفنی این کد را به
          کارشناس اعلام کنید.
        </p>
        <div className="row">
          {phone}
          <Link className="more" href="/cars">
            بازگشت به فهرست خودروها <ArrowLeft size={18} />
          </Link>
        </div>
      </section>
    );
  return (
    <section className={"wrap page split " + styles.inquiry}>
      <article>
        <h1>{topic === 0 ? "درخواست مشاوره" : topics[topic]}</h1>
        <p>
          کارشناس نمایشگاه برای پیگیری با شما تماس می‌گیرد. ثبت درخواست رایگان
          است و تعهد خرید ایجاد نمی‌کند.
        </p>
        <div className={styles.phone}>{phone}</div>
        {models.length > 0 && (
          <div className={styles.preview} aria-live="polite">
            {models.map((c) => (
              <figure key={c.id}>
                <img alt="" src={c.photo} />
                <figcaption>{c.name}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </article>
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          wait(true);
          setError("");
          const data = Object.fromEntries(new FormData(e.currentTarget));
          let src = "/inquiry";
          try {
            src = sessionStorage.getItem("hazrati_source") || src;
          } catch {}
          try {
            const res = await fetch("/api", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...data,
                source: src,
                additional: also,
                note: [
                  data.use && "کاربری: " + data.use,
                  data.count && "تعداد: " + data.count,
                  data.note,
                ]
                  .filter(Boolean)
                  .join(" — "),
              }),
            });
            const result = await res.json();
            if (res.ok) done(result.code);
            else setError(result.error);
          } catch {
            setError(
              "ارتباط با نمایشگاه برقرار نشد. دوباره تلاش کنید یا تلفنی تماس بگیرید.",
            );
          } finally {
            wait(false);
          }
        }}
      >
        <div className="pair">
          <label>
            نام و نام خانوادگی
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={80}
              minLength={2}
            />
          </label>
          <label>
            شماره همراه
            <input
              dir="ltr"
              type="tel"
              inputMode="tel"
              name="phone"
              placeholder="۰۹۱۲۱۲۳۴۵۶۷"
              autoComplete="tel"
              required
              maxLength={18}
            />
          </label>
        </div>
        <div className="pair">
          <label>
            موضوع درخواست
            <select
              name="topic"
              value={topics[topic]}
              onChange={(e) => choose(e.target.selectedIndex)}
            >
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            خودروی مورد نظر
            <select
              name="car"
              value={selected}
              onChange={(e) => {
                select(e.target.value);
                setAlso(also.filter((id) => id !== e.target.value));
              }}
            >
              <option value="">هنوز انتخاب نکرده‌ام / مدل دیگر</option>
              {cars.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {also.length > 0 && (
          <div className="also">
            مدل‌های دیگر برای مشاوره
            {also.map((id) => (
              <button
                type="button"
                key={id}
                onClick={() => setAlso(also.filter((v) => v !== id))}
                aria-label={"حذف " + cars.find((c) => c.id === id)?.name}
              >
                {cars.find((c) => c.id === id)?.name} ×
              </button>
            ))}
          </div>
        )}
        {heavy && (
          <div className="pair">
            <label>
              نوع بار و مسیر (اختیاری)
              <input
                name="use"
                maxLength={80}
                placeholder="مثلاً بار یخچالی، اردبیل تا تهران"
              />
            </label>
            <label>
              تعداد
              <input
                type="number"
                defaultValue="1"
                min="1"
                max="999"
                name="count"
              />
            </label>
          </div>
        )}
        <label>
          {initialNote
            ? "پرسش‌های پیشنهادی شما (قابل ویرایش)"
            : "توضیحات (اختیاری)"}
          <textarea
            name="note"
            rows={initialNote ? 6 : 3}
            defaultValue={initialNote}
            maxLength={850}
            placeholder={
              topic === 4
                ? "مدل و سال خودرو، قطعه یا خدمت مورد نیاز"
                : topic === 3
                  ? "زمان پیشنهادی برای بازدید"
                  : "سال، تیپ یا نوع پلاک مدنظرتان را بنویسید."
            }
          />
        </label>
        <input name="website" hidden tabIndex={-1} autoComplete="off" />
        <p className="hint">
          با ثبت درخواست، با تماس کارشناسان برای پیگیری موضوع مطابق{" "}
          <Link href="/privacy">سیاست حریم خصوصی</Link> موافقت می‌کنید.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button disabled={busy} className="btn dark">
          {busy ? "در حال ثبت…" : "ثبت درخواست"}
          <ArrowLeft size={18} />
        </button>
      </form>
    </section>
  );
}
