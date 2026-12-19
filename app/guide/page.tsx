import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Scale,
  RotateCcw,
  ChevronLeft,
} from "lucide-react";
import { cars } from "../../lib/db";
import { fa } from "../../lib/data";
import {
  groups,
  uses,
  plates,
  readGuide,
  adviceFor,
  type GuideParams,
} from "../../lib/guide";
import { Questions, ContactStrip } from "../sections";
import { Favorite, Share } from "../selection";
import styles from "./guide.module.css";

export const metadata = {
  title: "راهنمای انتخاب و خرید خودرو",
  description:
    "با انتخاب نوع خودرو، کاربری و پلاک، مدل‌های سواری و کشنده را بررسی کنید و پرسش‌های متناسب با خریدتان را از نمایشگاه بپرسید.",
  alternates: process.env.SITE_URL ? { canonical: "/guide" } : undefined,
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<GuideParams & { model?: string }>;
}) {
  const params = await searchParams;
  const { group, usage, plate, query } = readGuide(params);
  const heavy = group?.id === "heavy";
  const step = plate ? 4 : usage ? 3 : group ? 2 : 1;
  const back = usage
    ? "/guide?type=" + group?.id + (plate ? "&usage=" + usage.id : "")
    : "/guide";
  const list = plate
    ? cars().filter((c) => c.heavy === heavy && c.status !== "تحویل‌شده")
    : [];
  const matches = list.filter((c) => adviceFor(c)?.id === usage?.id);
  const model = matches.find((c) => c.id === params.model) ?? matches[0];
  const compare = [model, ...matches, ...list]
    .filter((c, i, all) => c && all.indexOf(c) === i)
    .slice(0, 3);
  const title = !group
    ? "چه نوع خودرویی می‌خواهید؟"
    : !usage
      ? heavy
        ? "برای ناوگان شما چه چیزی مهم‌تر است؟"
        : "بیشتر کجا رانندگی می‌کنید؟"
      : !plate
        ? "چه پلاکی در نظر دارید؟"
        : (model?.name ?? "برای این کاربری مدلی ثبت نشده");
  return (
    <>
      <section
        className={"wrap page " + styles.guide}
        aria-labelledby="question"
      >
        <div className={styles.bar}>
          <div className={styles.label}>
            {group && (
              <Link href={back} aria-label="مرحله قبل">
                <ArrowRight size={19} />
              </Link>
            )}
            راهنمای انتخاب خودرو
          </div>
          {plate ? (
            <Link className="more" href="/guide">
              <RotateCcw size={16} />
              شروع دوباره
            </Link>
          ) : (
            <div className={styles.progress}>
              مرحله {fa(step)} از ۳
              <div aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <i key={n} data-active={n <= step} />
                ))}
              </div>
            </div>
          )}
        </div>
        {!group ? (
          <>
            <h1 id="question">{title}</h1>
            <p>در سه مرحله، مدل پیشنهادی و پرسش‌های خرید را ببینید.</p>
            <div className={styles.types}>
              {groups.map((g) => (
                <Link key={g.id} href={"/guide?type=" + g.id}>
                  <img src={"/images/" + g.image + ".webp"} alt="" />
                  <span>
                    {g.title}
                    <ArrowLeft />
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : !plate ? (
          <div className={styles.stage}>
            <div>
              <div className={styles.past}>
                {[group.title, usage?.title].filter(Boolean).join(" / ")}
              </div>
              <h1 id="question">{title}</h1>
              {usage && (
                <p>
                  نوع پلاک، پرسش‌های استعلام را مشخص می‌کند. امکان شماره‌گذاری
                  به مقررات روز و مشخصات خودرو بستگی دارد.
                </p>
              )}
              <div className={styles.options}>
                {(usage ? plates : uses.filter((u) => u.heavy === heavy)).map(
                  (o) => (
                    <Link
                      key={o.id}
                      href={
                        "/guide?" +
                        query +
                        (usage ? "&plate=" : "&usage=") +
                        o.id
                      }
                    >
                      <span>
                        {o.title}
                        {"hint" in o && typeof o.hint === "string" && (
                          <small>{o.hint}</small>
                        )}
                      </span>
                      <ChevronLeft size={20} />
                    </Link>
                  ),
                )}
              </div>
            </div>
            <img
              className={styles.scene}
              alt=""
              src={
                "/images/" +
                (usage ? "interior" : heavy ? "volvo" : "mitsu") +
                ".webp"
              }
            />
          </div>
        ) : (
          usage && (
            <div className={styles.result}>
              <div className={styles.heading}>
                <div className={styles.past}>
                  {model && "پیشنهاد برای "}
                  {usage.title} /{" "}
                  {plate.id === "unsure" ? "نوع پلاک نامشخص" : plate.title}
                </div>
                <h1 id="question">{title}</h1>
              </div>
              <div className={styles.visual}>
                {model ? (
                  <>
                    <Link
                      className={styles.studio}
                      href={"/cars/" + model.id + "?" + query}
                    >
                      <img src={model.photo} alt={model.name} />
                      <span>
                        مشخصات خودرو <ArrowLeft size={18} />
                      </span>
                    </Link>
                    <div className={styles.tools}>
                      <Favorite car={model} />
                      <Share label="اشتراک نتیجه" />
                      {compare.length > 1 && (
                        <Link
                          className="more"
                          href={
                            "/compare?models=" +
                            compare.map((c) => c.id).join(",") +
                            "&" +
                            query
                          }
                        >
                          <Scale size={17} />
                          مقایسه با {fa(compare.length - 1)} مدل دیگر
                        </Link>
                      )}
                    </div>
                    {matches.length > 1 && (
                      <div className={styles.alternatives}>
                        مدل‌های دیگر برای این کاربری
                        {matches
                          .filter((c) => c.id !== model.id)
                          .map((c) => (
                            <Link
                              key={c.id}
                              href={"/guide?" + query + "&model=" + c.id}
                            >
                              {c.name} <ChevronLeft size={16} />
                            </Link>
                          ))}
                      </div>
                    )}
                  </>
                ) : (
                  <img
                    className={styles.scene}
                    src="/images/interior.webp"
                    alt=""
                  />
                )}
              </div>
              <div className={styles.advice}>
                <p>
                  {model
                    ? model.details
                    : "نیازتان را برای نمایشگاه بفرستید تا امکان تأمین خودروی متناسب با آن بررسی شود."}
                </p>
                <h2>پیش از خرید بپرسید</h2>
                <ol>
                  <li>{usage.question}</li>
                  <li>{plate.question}</li>
                </ol>
                <div className="row">
                  <Link
                    className="btn dark"
                    href={
                      "/inquiry?" +
                      query +
                      (model ? "&car=" + model.id : "&topic=2")
                    }
                  >
                    مشاوره با این پرسش‌ها <ArrowLeft size={18} />
                  </Link>
                  <Link className="more" href={"/cars?type=" + group.id}>
                    همه مدل‌ها <ChevronLeft size={16} />
                  </Link>
                </div>
                {model && (
                  <p className="hint">
                    وضعیت عرضه «{model.status}» است. امکان دریافت پلاک را
                    جداگانه استعلام کنید.
                  </p>
                )}
              </div>
            </div>
          )
        )}
      </section>
      <Questions />
      <ContactStrip />
    </>
  );
}
