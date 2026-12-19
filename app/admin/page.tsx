import { adviceFor, uses } from "../../lib/guide";
import db, { auth, creds, cars, setting, reports } from "../../lib/db";
import {
  Car,
  type ReportData,
  fa,
  faq,
  services,
  stages,
  statusList,
} from "../../lib/data";
import { login, logout, saveCar, updateLead, content, report } from "./actions";
export const metadata = {
  title: "مدیریت نمایشگاه",
  robots: { index: false, follow: false },
};
function Edit({ c }: { c?: Car }) {
  return (
    <details>
      <summary>
        {c ? c.name + (c.hidden ? " (پنهان)" : "") : "＋ افزودن خودرو"}
      </summary>
      <form action={saveCar} className="form">
        <input type="hidden" name="id" value={c?.id || ""} />
        <div className="pair">
          {(
            [
              ["name", "نام خودرو"],
              ["en", "نام لاتین"],
              ["brand", "برند"],
              ["body", "نوع بدنه"],
              ["year", "سال ساخت"],
              ["price", "قیمت به تومان"],
              ["market", "نوع عرضه"],
            ] as const
          ).map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                name={k}
                required={["name", "en", "brand", "body"].includes(k)}
                defaultValue={c?.[k]}
              />
            </label>
          ))}
          <label>
            وضعیت
            <select name="status" defaultValue={c?.status}>
              {statusList.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          کاربری در راهنمای انتخاب و مقایسه
          <select name="usage" defaultValue={c ? (adviceFor(c)?.id ?? "") : ""}>
            <option value="">بدون پیشنهاد</option>
            {uses.map((u) => (
              <option key={u.id} value={u.id}>
                {u.heavy ? "سنگین" : "سواری"} — {u.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          توضیحات
          <textarea name="details" required defaultValue={c?.details} />
        </label>
        <label>
          مشخصات (هر سطر به شکل عنوان | مقدار)
          <textarea name="info" defaultValue={c?.info} />
        </label>
        <label>
          تصویر اصلی تا ۵ مگابایت
          <input
            type="file"
            name="image"
            required={!c}
            accept="image/jpeg,image/webp,image/png"
          />
        </label>
        <label>
          افزودن به گالری (حداکثر ۶ تصویر، مجموع فایل‌های هر بار ذخیره تا ۵
          مگابایت)
          <input
            type="file"
            name="gallery"
            multiple
            accept="image/jpeg,image/webp,image/png"
          />
        </label>
        {c?.gallery?.map((src, i) => (
          <label className="check" key={src}>
            <img width={95} alt="" src={src} />
            <input type="checkbox" name="discard" value={src} />
            حذف عکس {fa(i + 1)} هنگام ذخیره
          </label>
        ))}
        <label className="check">
          <input type="checkbox" name="heavy" defaultChecked={c?.heavy} /> سنگین
        </label>
        <label className="check">
          <input type="checkbox" name="hidden" defaultChecked={c?.hidden} />
          پنهان کردن از سایت
        </label>
        <button className="btn dark">ذخیره خودرو</button>
      </form>
    </details>
  );
}
type Lead = {
  id: number;
  created: number;
  name: string;
  phone: string;
  topic: string;
  car: string;
  note: string;
  source: string;
  stage: string;
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  if (!(await auth()))
    return (
      <section className="wrap page copy">
        <h1>ورود به مدیریت</h1>
        {!creds() ? (
          <p>ورود مدیر هنوز فعال نشده است.</p>
        ) : (
          <form className="form" action={login}>
            <label>
              رمز مدیریت
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && (
              <p className="error">
                رمز درست نیست یا تعداد تلاش‌ها بیش از حد مجاز است.
              </p>
            )}
            <button className="btn dark">ورود</button>
          </form>
        )}
      </section>
    );
  const models = cars();
  const leads = db
    .prepare("select * from leads order by id desc")
    .all() as Lead[];
  const metrics = db
    .prepare(
      "select event, count(*) as count from events where created>? group by event",
    )
    .all(Date.now() - 30 * 86400000);
  return (
    <section className="wrap page admin">
      <div className="sectionTop">
        <h1>مدیریت نمایشگاه</h1>
        <form action={logout}>
          <button className="btn line">خروج</button>
        </form>
      </div>
      {error && (
        <p className="error">
          ذخیره انجام نشد. تصویر، نشانی یا فیلدهای ورودی را بررسی کنید.
        </p>
      )}
      {ok && <p role="status">تغییرات ثبت شد.</p>}
      <details>
        <summary>آمار ۳۰ روز گذشته</summary>
        <dl>
          {metrics.map((r) => (
            <div key={String(r.event)}>
              <dt>{String(r.event)}</dt>
              <dd>{fa(Number(r.count))}</dd>
            </div>
          ))}
        </dl>
      </details>
      <h2>درخواست‌ها ({fa(leads.length)})</h2>
      {leads.map((l) => (
        <details key={l.id}>
          <summary>
            {fa(l.id + 1000)} • {l.name} • {l.car || l.topic} • {l.stage}
          </summary>
          <form className="form" action={updateLead}>
            <input type="hidden" name="id" value={l.id} />
            <strong>
              {l.topic} •{" "}
              {new Date(l.created).toLocaleString("fa-IR", {
                timeZone: "Asia/Tehran",
              })}
            </strong>
            <a href={"tel:" + l.phone}>{l.phone}</a>
            <p>{l.note}</p>
            <p>ورود از {l.source}</p>
            <select
              aria-label="وضعیت پیگیری"
              name="stage"
              defaultValue={l.stage}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label className="check">
              <input type="checkbox" name="erase" value="yes" />
              حذف دائمی این درخواست هنگام ذخیره
            </label>
            <button className="btn dark">ذخیره وضعیت</button>
          </form>
        </details>
      ))}
      <h2>مدیریت خودروها</h2>
      <Edit />
      {cars(true).map((c) => (
        <Edit c={c} key={c.id} />
      ))}
      <h2>تحویل‌ها</h2>
      <ReportEditor models={models} />
      {reports().map((item) => (
        <ReportEditor key={item.url} item={item} models={models} />
      ))}
      <details>
        <summary>محتوای سایت و ساعات کار</summary>
        <form className="form" action={content}>
          {[
            [
              ["about", "معرفی مجموعه", ""],
              ["hours", "ساعت کاری", ""],
            ],
            services.map(([t, v], i) => ["service" + i, t, v]),
            faq.map(([t, v], i) => ["faq" + i, t, v]),
          ]
            .flat()
            .map(([key, title, value]) => (
              <label key={key}>
                {title}
                <textarea name={key} defaultValue={setting(key, value)} />
              </label>
            ))}
          <button className="btn dark">ذخیره محتوا</button>
        </form>
      </details>
    </section>
  );
}

function ReportEditor({ item, models }: { item?: ReportData; models: Car[] }) {
  return (
    <details>
      <summary>{item ? item.name + " • " + item.note : "ثبت گزارش"}</summary>
      <form className="form" action={report}>
        <input type="hidden" name="previous" value={item?.url ?? ""} />
        <label>
          مدل خودرو
          <input name="name" defaultValue={item?.name} required />
        </label>
        <label>
          گروه خودرو
          <select name="type" defaultValue={item?.type ?? "light"}>
            <option value="light">سواری</option>
            <option value="heavy">سنگین</option>
          </select>
        </label>
        <label>
          پیوند به خودرو از همین گروه (اختیاری)
          <select name="carId" defaultValue={item?.carId}>
            <option value="">بدون پیوند</option>
            {models
              .filter((c) => c.status !== "تحویل‌شده")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          شرح
          <input name="note" defaultValue={item?.note} required />
        </label>
        <label>
          لینک اینستاگرام
          <input
            name="url"
            defaultValue={item?.url}
            type="url"
            required
            dir="ltr"
          />
        </label>
        <label>
          تصویر کاور گزارش (اختیاری، تا ۵ مگابایت)
          <input
            type="file"
            name="cover"
            accept="image/jpeg,image/webp,image/png"
          />
        </label>
        {item?.cover && (
          <label className="check">
            <img width="74" src={item.cover} alt="کاور فعلی" />
            <input type="checkbox" name="discard" /> برداشتن کاور فعلی
          </label>
        )}
        <button className="btn dark">
          {item ? "ذخیره گزارش" : "افزودن گزارش"}
        </button>
        {item && (
          <button className="btn line" name="remove" formNoValidate value="yes">
            حذف از فهرست
          </button>
        )}
      </form>
    </details>
  );
}
