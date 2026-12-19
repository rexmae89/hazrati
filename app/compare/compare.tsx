"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, X, Plus } from "lucide-react";
import { Car, fa } from "../../lib/data";
import { useChoices, comparePath, Favorite, Share } from "../selection";

import { adviceFor } from "../../lib/guide";
const aliases: Record<string, string> = {
  "نوع استفاده": "کاربری",
  "نوع کابین": "کابین",
  "نوع پیشرانه": "پیشرانه",
};
function specs(car: Car) {
  const fields = new Map<string, string>([
    ["برند", car.brand],
    ["نوع خودرو", car.body],
    ["سال ساخت", car.year],
    ["نوع عرضه", car.market],
    ["وضعیت عرضه", car.status],
    ["قیمت", car.price ? car.price + " تومان" : ""],
  ]);
  const advice = adviceFor(car);
  if (advice) {
    fields.set("کاربرد پیشنهادی", advice.title);
    fields.set("هنگام بازدید بررسی کنید", advice.focus);
  }
  for (const line of car.info.split("\n")) {
    const [k, v] = line.split("|").map((s) => s.trim());
    if (
      k &&
      v &&
      !fields.has(aliases[k] || k) &&
      !(advice && (aliases[k] || k) === "کاربری")
    )
      fields.set(aliases[k] || k, v);
  }
  return fields;
}
export default function Compare({
  cars,
  initial,
  shared,
  context,
}: {
  cars: Car[];
  initial: string[];
  shared: boolean;
  context: string;
}) {
  const { chosen, compare } = useChoices();
  const [selection, set] = useState<string[] | null>(shared ? initial : null);
  const ids = selection ?? chosen;
  const [different, filter] = useState(false);
  const list = ids.flatMap((id) => cars.filter((c) => c.id === id));
  function update(next: string[]) {
    set(next);
    compare(next);
    window.history.replaceState(null, "", comparePath(next) + context);
  }
  const columns = list.map(specs);
  const rows = Array.from(
    new Set(columns.flatMap((col) => Array.from(col.keys()))),
  )
    .map((key) => ({ key, values: columns.map((col) => col.get(key) || "") }))
    .filter(
      (r) =>
        r.values.some(Boolean) &&
        (!different || list.length < 2 || new Set(r.values).size > 1),
    );
  const others = cars.filter((c) => !ids.includes(c.id));
  return (
    <section className="page wrap comparison">
      <div className="sectionTop">
        <h1>مقایسه خودروها</h1>
        {list.length > 1 && (
          <Share label="اشتراک مقایسه" path={comparePath(ids) + context} />
        )}
        <Link className="more" href="/cars">
          فهرست خودروها <ArrowLeft size={17} />
        </Link>
      </div>
      <div className="compareTools">
        {ids.length < 3 && others.length > 0 && (
          <label className="addCar">
            <Plus size={18} />
            <select
              aria-label="افزودن خودرو به مقایسه"
              value=""
              onChange={(e) => update([...ids, e.target.value])}
            >
              <option value="" disabled>
                {
                  [
                    "خودروی اول را انتخاب کنید",
                    "انتخاب خودروی دوم",
                    "افزودن خودروی سوم",
                  ][ids.length]
                }
              </option>
              {others.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {list.length > 1 && (
          <label className="check">
            <input
              type="checkbox"
              checked={different}
              onChange={(e) => filter(e.target.checked)}
            />{" "}
            فقط تفاوت‌ها
          </label>
        )}
      </div>
      {list.length === 0 ? (
        <div className="grid">
          {cars.map((c) => (
            <button className="pick" key={c.id} onClick={() => update([c.id])}>
              <img src={c.photo} alt="" />
              {c.name}
            </button>
          ))}
        </div>
      ) : (
        <>
          <table className="matrix">
            <caption>مشخصات مدل‌ها</caption>
            <thead>
              <tr>
                {list.map((c) => (
                  <th key={c.id} scope="col">
                    <div className="comparePhoto">
                      <img src={c.photo} alt="" />
                      <button
                        className="remove"
                        aria-label={"حذف " + c.name}
                        onClick={() => update(ids.filter((id) => id !== c.id))}
                      >
                        <X size={17} />
                      </button>
                      <Favorite car={c} />
                    </div>
                    <Link
                      href={
                        "/cars/" +
                        c.id +
                        (context ? "?" + context.slice(1) : "")
                      }
                    >
                      {c.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map(({ key, values }) => (
              <tbody key={key}>
                <tr>
                  <th colSpan={list.length} scope="rowgroup">
                    {key}
                  </th>
                </tr>
                <tr>
                  {values.map((v, i) => (
                    <td key={i}>{v ? fa(v) : "—"}</td>
                  ))}
                </tr>
              </tbody>
            ))}
          </table>
          <p className="hint">
            خط تیره یعنی مشخصات این مدل هنوز ثبت نشده است. امکانات هر تیپ را پیش
            از خرید استعلام کنید.
          </p>
          {list.length > 1 && (
            <Link
              className="btn dark"
              href={
                "/inquiry?car=" +
                list[0].id +
                "&with=" +
                ids.slice(1).join(",") +
                context
              }
            >
              مشاوره برای این مدل‌ها <ArrowLeft size={18} />
            </Link>
          )}
        </>
      )}
    </section>
  );
}
