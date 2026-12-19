import { ArrowUpLeft, MapPin, Phone } from "lucide-react";
import { tel, fa, mobile, instagram } from "../../lib/data";
import { setting } from "../../lib/db";
import Link from "next/link";
export const metadata = { title: "تماس و بازدید از نمایشگاه" };
export default function Page() {
  return (
    <section className="wrap page split">
      <article>
        <h1>تماس با گروه حضرتی</h1>
        <p>اردبیل، خیابان جام‌جم، روبه‌روی بیمه آسیا</p>
        <p>
          {setting(
            "hours",
            "برای اطلاع از ساعت بازدید و حضور خودرو، پیش از مراجعه با نمایشگاه هماهنگ کنید.",
          )}
        </p>
        <div className="row">
          <a
            className="btn line"
            href="https://www.google.com/maps/search/?api=1&query=گروه+خودرویی+حضرتی+اردبیل+جام+جم"
            target="_blank"
            rel="noopener"
          >
            <MapPin size={18} />
            جست‌وجو در نقشه
          </a>
          <Link className="btn dark" href="/inquiry?topic=3">
            درخواست بازدید
          </Link>
        </div>
      </article>
      <div className="form contacts">
        {[tel, mobile, "09120037228"].map((num, i) => (
          <a key={num} href={"tel:" + num}>
            <Phone size={18} />
            {i ? "همراه" : "نمایشگاه"}
            <bdi dir="ltr">{fa(num)}</bdi>
          </a>
        ))}
        <a target="_blank" rel="noopener" href={instagram}>
          <ArrowUpLeft size={18} />
          اینستاگرام<bdi dir="ltr">@hazratigroup</bdi>
        </a>
      </div>
    </section>
  );
}
