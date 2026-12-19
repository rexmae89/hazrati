import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { fa } from "../../../lib/data";
import { buying } from "../../../lib/buying";
import { Reading } from "../reading";
import styles from "../buying.module.css";

type Props = { params: Promise<{ slug: string }> };
async function getArticle({ params }: Props) {
  const { slug } = await params;
  return buying.find((a) => a.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const article = await getArticle(props);
  return {
    title: article.title,
    description: article.intro,
    alternates: process.env.SITE_URL
      ? { canonical: "/buying/" + article.slug }
      : undefined,
  };
}
export default async function Page(props: Props) {
  const { slug, image, title, intro, points } = await getArticle(props);
  return (
    <>
      <article>
        <div className={styles.cover}>
          <div className={"wrap " + styles.lead}>
            <div>
              <span className="kicker">راهنمای خرید خودروهای وارداتی</span>
              <h1>{title}</h1>
              <p>{intro}</p>
            </div>
            <img src={"/images/" + image + ".webp"} alt="" />
          </div>
        </div>
        <div className={"wrap " + styles.content}>
          <div>
            {points.map(([heading, detail], i) => (
              <section key={heading} className={styles.point}>
                <span aria-hidden="true">{fa("0" + (i + 1))}</span>
                <div>
                  <h2>{heading}</h2>
                  <p>{detail}</p>
                </div>
              </section>
            ))}
          </div>
          <form action="/inquiry" method="get" className={styles.ask}>
            <input name="article" value={slug} type="hidden" />
            <h2>از کارشناس بپرسید</h2>
            <p>
              سؤال‌های دلخواهتان را انتخاب کنید. پیش از ارسال می‌توانید متن را
              ویرایش کنید.
            </p>
            {points.map(([, , question], i) => (
              <label key={question}>
                <input type="checkbox" name="ask" value={i} defaultChecked />
                {question}
              </label>
            ))}
            <button className="btn dark">
              ادامه در فرم مشاوره <ArrowLeft size={19} />
            </button>
          </form>
        </div>
      </article>
      <Reading current={slug} />
    </>
  );
}
