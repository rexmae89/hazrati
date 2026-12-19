import { Choose, Favorite, Share } from "../../selection";
import { Card, Gallery } from "../../catalog";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  Phone,
  CalendarDays,
  Scale,
} from "lucide-react";
import { fa, tel } from "../../../lib/data";
import { cars } from "../../../lib/db";
import { Questions } from "../../sections";
import { readGuide, adviceFor, type GuideParams } from "../../../lib/guide";
import MobileInquiry from "./mobile-inquiry";
import "./model.css";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<GuideParams>;
};
async function car(p: Props) {
  const id = (await p.params).id;
  return cars().find((c) => c.id === id) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const c = await car(p);
  return {
    title: c.name,
    description: c.details,
    alternates: process.env.SITE_URL
      ? { canonical: "/cars/" + c.id }
      : undefined,
  };
}
const campaign: Record<string, string> = {
  "land-cruiser": "landscape",
  "fh-aero": "volvo",
  outlander: "mitsu",
};

export default async function Page(p: Props) {
  const c = await car(p);
  const { group, plate, query } = readGuide(await p.searchParams);
  const context =
    plate && (group?.id === "heavy") === c.heavy ? "&" + query : "";
  const type = c.heavy ? "heavy" : "light";
  const photos = [c.photo, ...(c.gallery ?? [])];
  if (
    photos.length === 1 &&
    campaign[c.id] &&
    c.photo === "/images/" + c.id + ".webp"
  )
    photos.unshift("/images/" + campaign[c.id] + ".webp");
  const similar = cars()
    .filter(
      (v) => v.heavy === c.heavy && v.id !== c.id && v.status !== "تحویل‌شده",
    )
    .slice(0, 3);
  const delivered = c.status === "تحویل‌شده";
  const baseInquiry = "/inquiry?topic=" + (delivered ? 2 : 1) + "&car=" + c.id;
  const inquiry = baseInquiry + context;
  const visit = "/inquiry?topic=3&car=" + c.id + context;
  const advice = adviceFor(c);
  const specs = [
    ["نوع خودرو", c.body],
    ["سال ساخت", c.year],
    ...c.info
      .split("\n")
      .map((line) => line.split("|").map((part) => part.trim())),
    ["نوع عرضه", c.market],
  ].filter(([a, b]) => a && b);
  return (
    <>
      <section className="modelTop" aria-labelledby="modelTitle">
        <div className="wrap">
          <div className="detailHeading">
            <Link
              className="more"
              href={
                context
                  ? "/guide?" + query + "&model=" + c.id
                  : "/cars?type=" + type
              }
            >
              {context
                ? "نتیجه راهنما"
                : c.heavy
                  ? "خودروهای سنگین"
                  : "خودروهای سواری"}
              <ChevronLeft size={17} />
            </Link>
            <div className="detailTools">
              {!delivered && (
                <>
                  <Favorite car={c} />
                  <Choose car={c} />
                </>
              )}
              <Share />
            </div>
          </div>
          <div className="modelIntro">
            <div className="modelTitle">
              <small dir="ltr" lang="en">
                {c.en}
              </small>
              <h1 id="modelTitle">{c.name}</h1>
            </div>
            <Gallery name={c.name} photos={photos} />
            <div className="modelOffer">
              <p>{c.details}</p>
              <dl>
                <div>
                  <dt>وضعیت عرضه</dt>
                  <dd>{c.status}</dd>
                </div>
                {!delivered && c.price && (
                  <div>
                    <dt>قیمت</dt>
                    <dd>{fa(c.price)} تومان</dd>
                  </div>
                )}
              </dl>
              {c.updated && (
                <p className="hint">
                  آخرین بازبینی{" "}
                  {new Date(c.updated).toLocaleDateString("fa-IR", {
                    timeZone: "Asia/Tehran",
                  })}
                </p>
              )}
              <div className="modelActions" id="modelActions">
                <Link className="btn primary" href={inquiry}>
                  {delivered ? "درخواست مدل مشابه" : "استعلام این خودرو"}
                  <ArrowLeft size={18} />
                </Link>
                <a className="btn ghost" href={"tel:" + tel}>
                  <Phone size={17} />
                  تماس
                </a>
              </div>
              <Link className="visit" href={visit}>
                <CalendarDays size={16} />
                {delivered
                  ? "هماهنگی بازدید از مدل‌های مشابه"
                  : "هماهنگی بازدید در نمایشگاه"}
                <ChevronLeft size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap page modelSpecs" aria-labelledby="specTitle">
        <div>
          <h2 id="specTitle">مشخصات خودرو</h2>
          <p>
            تصاویر برای معرفی مدل هستند. مشخصات و تجهیزات تیپ مورد نظر را پیش از
            خرید بررسی کنید.
          </p>
          {!delivered && similar.length > 0 && (
            <Link
              className="more"
              href={
                "/compare?models=" +
                [c, ...similar.slice(0, 2)].map((v) => v.id).join(",") +
                context
              }
            >
              <Scale size={19} />
              مقایسه با مدل‌های هم‌گروه
              <ArrowLeft size={17} />
            </Link>
          )}
        </div>
        <dl>
          {specs.map(([a, b], i) => (
            <div key={i}>
              <dt>{a}</dt>
              <dd>{fa(b)}</dd>
            </div>
          ))}
        </dl>
      </section>
      {advice && !delivered && (
        <aside className="inspection">
          <div className="wrap">
            <div>
              <h2>برای {advice.title} چه چیزی را بررسی کنیم؟</h2>
              <p>{advice.question}</p>
            </div>
            <Link
              className="btn line"
              href={
                baseInquiry +
                "&type=" +
                type +
                "&usage=" +
                advice.id +
                (plate && context ? "&plate=" + plate.id : "&question=1")
              }
            >
              از کارشناس بپرسید <ArrowLeft size={18} />
            </Link>
          </div>
        </aside>
      )}
      {similar.length > 0 && (
        <section className="wrap page related">
          <div className="sectionTop">
            <h2>مدل‌های هم‌گروه</h2>
            <Link href={"/cars?type=" + type} className="more">
              مشاهده همه <ArrowLeft size={18} />
            </Link>
          </div>
          <div className="grid">
            {similar.map((v) => (
              <Card c={v} key={v.id} />
            ))}
          </div>
        </section>
      )}
      <Questions short />
      <MobileInquiry href={inquiry} delivered={delivered} />
    </>
  );
}
