import Link from "next/link";
import { ArrowLeft, ArrowUpLeft } from "lucide-react";
import { buying } from "../../lib/buying";
import { fa } from "../../lib/data";
import styles from "./buying.module.css";

export function Reading({ current }: { current?: string }) {
  return (
    <section className={styles.reading} id="buying">
      <div className={"wrap " + styles.library}>
        <div>
          <h2>
            {current ? "راهنماهای دیگر" : "راهنمای خرید خودروهای وارداتی"}
          </h2>
          <Link className="more" href="/guide">
            راهنمای انتخاب مدل <ArrowLeft size={18} />
          </Link>
        </div>
        <div>
          {buying
            .filter((a) => a.slug !== current)
            .map((article, i) => (
              <Link
                key={article.slug}
                href={"/buying/" + article.slug}
                className={styles.story}
              >
                <span aria-hidden="true">{fa("0" + (i + 1))}</span>
                {article.title}
                <ArrowUpLeft size={21} />
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
