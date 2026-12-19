import Link from "next/link";
import { ArrowLeft, ChevronLeft, MapPin } from "lucide-react";
import { Reports } from "../sections";
import { setting } from "../../lib/db";
import styles from "./story.module.css";
export const metadata = {
  title: "درباره گروه خودرویی حضرتی اردبیل",
  description:
    "آشنایی با مجموعه حضرتی، تأمین خودروهای سواری و کشنده و هماهنگی بازدید از نمایشگاه اردبیل.",
};

function Signature() {
  return (
    <div className={styles.signature} aria-hidden="true">
      <svg viewBox="0 0 640 440" fill="none">
        <defs>
          <linearGradient id="silverLine" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#eff3f7" />
            <stop offset=".38" stopColor="#8e99a5" />
            <stop offset=".59" stopColor="white" />
            <stop offset="1" stopColor="#687480" />
          </linearGradient>
        </defs>
        <g stroke="#c9d3de" strokeWidth=".7" opacity=".21">
          <path d="M0 220H640 M320 0V440 M90 78H550 M90 362H550 M206 15V425 M434 15V425" />
          <path d="M74 63L566 377 M74 377L566 63" strokeDasharray="4 6" />
          <ellipse cx="320" cy="220" rx="182" ry="182" />
        </g>
        <g transform="translate(137 75) scale(6.32)" fill="url(#silverLine)">
          <path
            fillRule="evenodd"
            d="M1 22Q10 22 11 19C13 -4 23 -6 29 13C35 -6 45 -4 47 19Q48 22 56 22V24Q48 24 47 27C45 50 35 52 29 33C23 52 13 50 11 27Q10 24 1 24ZM13.3 17C15 -4 24 -1 27.3 16Q28 22 22 22H18Q13 22 13.3 17M31 16C34 -1 43 -4 44.7 17Q45 22 40 22H36Q30 22 31 16M13.3 29C15 50 24 47 27.3 30Q28 24 22 24H18Q13 24 13.3 29M31 30C34 47 43 50 44.7 29Q45 24 40 24H36Q30 24 31 30"
          />
        </g>{" "}
      </svg>
    </div>
  );
}
export default function Page() {
  return (
    <>
      <section className={styles.story}>
        <div className={"wrap " + styles.lead}>
          <div>
            <small dir="ltr" lang="en">
              Hazrati Group / Ardabil
            </small>
            <h1>گروه خودرویی حضرتی</h1>
            <p>
              {setting(
                "about",
                "در نمایشگاه حضرتی اردبیل، گفت‌وگو را با مسیرهای شما شروع می‌کنیم. برای یک خانواده، فضای صندلی‌ها و صندوق در سفر مهم است. برای یک رانندهٔ جاده، وزن بار و شیب مسیر. همین تفاوت‌ها به ما کمک می‌کند مدل و تیپ مناسب را برای تأمین در مناطق آزاد یا سرزمین اصلی بررسی کنیم.",
              )}
            </p>
            <Link href="/guide" className="btn primary">
              راهنمای انتخاب خودرو <ArrowLeft size={18} />
            </Link>
          </div>
          <Signature />
        </div>
      </section>
      <section className={"wrap page storyBody " + styles.visit}>
        <img
          src="/images/interior.webp"
          alt="نمای نزدیک کابین خودرو"
          loading="lazy"
          width={1280}
          height={853}
        />
        <div>
          <h2>پیش از بازدید نمایشگاه</h2>
          <p>
            مدل، سال ساخت و محل ترددتان را با ما در میان بگذارید تا شرایط عرضه و
            امکان بازدید از همان خودرو را بررسی کنیم.
          </p>
          <p>
            {setting(
              "hours",
              "پیش از حرکت، زمان مراجعه و حضور خودرو در نمایشگاه را با کارشناس هماهنگ کنید.",
            )}
          </p>
          <address>
            <MapPin size={19} />
            اردبیل، خیابان جام‌جم، روبه‌روی بیمه آسیا
          </address>
          <div className="row">
            <Link href="/inquiry?topic=3" className="btn dark">
              هماهنگی بازدید <ArrowLeft size={17} />
            </Link>
            <Link href="/contact" className="more">
              تماس و مسیریابی <ChevronLeft size={16} />
            </Link>
          </div>
        </div>
      </section>
      <Reports />
    </>
  );
}
