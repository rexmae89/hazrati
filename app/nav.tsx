"use client";
import { SavedLink } from "./selection";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Scale,
  Compass,
  Phone,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ArrowRight,
  MapPin,
  ArrowUpLeft,
  ArrowLeft,
  Search,
  CalendarDays,
  Headset,
} from "lucide-react";
import { instagram, mobile, tel, fa, type Car } from "../lib/data";
import { modelSearch } from "../lib/search";
import { buying } from "../lib/buying";
import styles from "./nav.module.css";

type Model = Pick<
  Car,
  "id" | "name" | "en" | "photo" | "body" | "year" | "brand" | "info"
>;
const menus = {
  buy: "خرید و سفارش",
  service: "خدمات",
  search: "جست‌وجو",
};
type Panel = keyof typeof menus;
const mainPanels = ["buy", "service"] as const;
const direct = [
  ["/deliveries", "تحویل‌ها"],
  ["/about", "درباره ما"],
  ["/contact", "تماس با ما"],
];
const shoppingLinks = [
  ["/guide", "راهنمای انتخاب خودرو"],
  ["/compare", "مقایسه مدل‌ها"],
  ["/saved", "علاقه‌مندی‌های من"],
  ["/inquiry?topic=1", "استعلام قیمت و موجودی"],
  ["/inquiry?topic=2", "درخواست تأمین مدل دلخواه"],
];
const servicesLinks = [
  ["/services", "معرفی همه خدمات"],
  ["/inquiry", "مشاوره پیش از خرید"],
  ["/inquiry?topic=2", "سفارش و تأمین خودرو"],
  ["/inquiry?topic=3", "هماهنگی بازدید از نمایشگاه"],
];
const supportLinks = [
  ["/services#after", "خدمات پس از فروش"],
  ["/inquiry?topic=4", "درخواست قطعه و تعمیرات"],
  ["/guide#faq", "پرسش‌های متداول"],
  ["/contact", "شماره‌ها و نشانی نمایشگاه"],
];
function Directory({ title, links }: { title: string; links: string[][] }) {
  return (
    <div className={styles.directory}>
      <strong>{title}</strong>
      {links.map(([href, text]) => (
        <Link key={href} href={href}>
          {text}
          <ChevronLeft size={16} />
        </Link>
      ))}
    </div>
  );
}
function Resources({ purchase }: { purchase: boolean }) {
  return (
    <div className={styles.resources}>
      <Directory
        title={purchase ? "انتخاب و سفارش" : "از مشاوره تا تحویل"}
        links={purchase ? shoppingLinks : servicesLinks}
      />
      <Directory
        title={purchase ? "راهنمای خرید وارداتی" : "پشتیبانی مشتریان"}
        links={
          purchase
            ? [
                ...buying.map((a) => ["/buying/" + a.slug, a.title]),
                ["/guide#faq", "پرسش‌های متداول"],
              ]
            : supportLinks
        }
      />
      <Link
        href={purchase ? "/guide" : "/inquiry?topic=3"}
        className={styles.promo}
      >
        <img
          alt=""
          src={purchase ? "/images/mitsu.webp" : "/images/interior.webp"}
        />
        <span>
          {purchase ? "مدل مناسب خود را پیدا کنید" : "درخواست بازدید حضوری"}{" "}
          <ArrowLeft size={21} />
        </span>
      </Link>
    </div>
  );
}
function ModelSearch({ models }: { models: Model[] }) {
  const [q, setQ] = useState("");
  const items = models.filter(modelSearch(q));
  const brands = [...new Set(models.map((c) => c.brand))].filter(Boolean);
  const target = "/cars?q=" + encodeURIComponent(q);
  return (
    <>
      <form className={styles.searchForm} action="/cars" role="search">
        <Search size={22} />
        <input
          autoFocus
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="جست‌وجوی مدل یا برند"
          placeholder="نام مدل یا برند را وارد کنید"
          maxLength={70}
        />
        <button aria-label="نمایش نتایج در فهرست">
          <ArrowLeft size={20} />
        </button>
      </form>
      <div className={styles.showroom}>
        <div className={styles.rail}>
          <strong role="status">{fa(items.length)} نتیجه</strong>
          <Link className={styles.all} href="/cars">
            همه خودروها
            <ArrowLeft size={17} />
          </Link>
        </div>
        <div className={styles.results}>
          {items.length > 0 ? (
            <div className={styles.cars}>
              {items.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  href={"/cars/" + c.id}
                  className={styles.model}
                >
                  <div>
                    <img src={c.photo} alt="" />
                  </div>
                  <span>
                    <small dir="ltr" lang="en">
                      {c.en}
                    </small>
                    <b>{c.name}</b>
                    <em>
                      {c.body} {fa(c.year)}
                    </em>
                  </span>
                  <ArrowUpLeft size={17} />
                </Link>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>مدلی با این مشخصات در فهرست نیست.</p>
              <Link className="more" href="/inquiry?topic=2">
                درخواست تأمین خودرو <ArrowLeft size={17} />
              </Link>
            </div>
          )}
          {items.length > 6 && (
            <Link className="more" href={target}>
              مشاهده همه نتایج <ArrowLeft size={17} />
            </Link>
          )}
        </div>
      </div>
      <div className={styles.shortcuts}>
        <div>
          {brands.length > 0 && <strong>برندها</strong>}
          {brands.map((b) => (
            <Link key={b} href={"/cars?brand=" + encodeURIComponent(b)}>
              {b}
            </Link>
          ))}
        </div>
        <div>
          <Link href="/compare">
            <Scale size={18} />
            مقایسه خودروها
          </Link>
          <Link href="/guide">
            <Compass size={18} />
            راهنمای انتخاب
          </Link>
        </div>
      </div>
    </>
  );
}
function PanelBody({ panel, models }: { panel: Panel; models: Model[] }) {
  return panel === "search" ? (
    <ModelSearch models={models} />
  ) : (
    <Resources purchase={panel === "buy"} />
  );
}
function MobileIndex({ show }: { show: (panel: Panel) => void }) {
  return (
    <div className={styles.index}>
      <Link href="/cars" className={styles.promo}>
        <img src="/images/landscape.webp" alt="" />
        <span>
          خودروها <ArrowLeft size={21} />
        </span>
      </Link>
      <div className={styles.mobileLinks}>
        <button onClick={() => show("buy")}>
          خرید و سفارش
          <ChevronLeft size={19} />
        </button>
        <button onClick={() => show("service")}>
          خدمات
          <ChevronLeft size={19} />
        </button>
        {direct.map(([href, title]) => (
          <Link href={href} key={href}>
            {title}
            <ArrowUpLeft size={17} />
          </Link>
        ))}
      </div>
      <div className={styles.quick}>
        <Link href="/guide">
          <Compass />
          راهنمای انتخاب
        </Link>
        <Link href="/compare">
          <Scale />
          مقایسه
        </Link>
        <Link href="/inquiry?topic=3">
          <CalendarDays />
          بازدید
        </Link>
      </div>
      <Link className="btn dark" href="/inquiry">
        <Headset size={18} />
        درخواست مشاوره
        <ArrowLeft size={18} />
      </Link>
    </div>
  );
}
export function Header({ models }: { models: Model[] }) {
  const path = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const active = path.startsWith("/cars")
    ? "cars"
    : ["/guide", "/compare", "/inquiry"].includes(path) ||
        path.startsWith("/buying/")
      ? "buy"
      : path === "/services"
        ? "service"
        : null;
  function close() {
    drawer.current?.close();
    setMobile(false);
    setPanel(null);
  }
  function choose(next: Panel, btn: HTMLButtonElement) {
    trigger.current = btn;
    setPanel((current) => (current === next ? null : next));
  }
  useEffect(() => {
    close();
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !drawer.current?.open &&
        header.current?.querySelector('[aria-expanded="true"]')
      ) {
        close();
        trigger.current?.focus();
      }
    }
    const mq = window.matchMedia("(max-width: 940px)");
    mq.addEventListener("change", close);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      mq.removeEventListener("change", close);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [path]);
  useEffect(() => {
    if (mobile) {
      if (!drawer.current?.open) drawer.current?.showModal();
      drawer.current?.scrollTo(0, 0);
      if (panel === "search") drawer.current?.querySelector("input")?.focus();
      else if (panel) back.current?.focus();
    }
  }, [mobile, panel]);
  return (
    <header
      ref={header}
      className={
        (path === "/" ? "over " : "") +
        (panel && !mobile ? styles.expanded : "")
      }
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close();
      }}
    >
      <div className="wrap bar">
        <button
          className="hamb"
          aria-label="فهرست"
          aria-haspopup="dialog"
          aria-expanded={mobile}
          onClick={() => setMobile(true)}
        >
          <Menu />
        </button>
        <Logo />
        <nav className={styles.top} aria-label="منوی اصلی">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>
            خانه
          </Link>
          <Link
            href="/cars"
            aria-current={
              path === "/cars"
                ? "page"
                : active === "cars"
                  ? "location"
                  : undefined
            }
          >
            خودروها
          </Link>
          {mainPanels.map((key) => (
            <button
              key={key}
              aria-expanded={panel === key && !mobile}
              data-current={active === key}
              aria-controls={
                panel === key && !mobile ? "catalog-menu" : undefined
              }
              onClick={(e) => choose(key, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  trigger.current = e.currentTarget;
                  setPanel(key);
                  requestAnimationFrame(() =>
                    header.current
                      ?.querySelector<HTMLElement>(
                        "#catalog-menu a,#catalog-menu button",
                      )
                      ?.focus(),
                  );
                }
              }}
            >
              {menus[key]}
              <ChevronDown size={15} />
            </button>
          ))}
          {direct.map(([href, title]) => (
            <Link
              href={href}
              key={href}
              aria-current={path === href ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="navActions">
          <button
            className={styles.lookup}
            aria-label="جست‌وجوی خودرو"
            aria-expanded={panel === "search" && !mobile}
            onClick={(e) => choose("search", e.currentTarget)}
          >
            <Search size={21} />
          </button>
          <SavedLink />
          <a href={"tel:" + tel} className="tel" aria-label="تماس با نمایشگاه">
            <Phone size={18} />
            <bdi dir="ltr">۰۴۵ ۳۳۸۱ ۴۰۱۰</bdi>
          </a>
        </div>
      </div>
      {panel && !mobile && (
        <>
          <div className={styles.shade} aria-hidden="true" onClick={close} />
          <div id="catalog-menu" className={styles.panel} key={panel}>
            <nav className="wrap" aria-label={menus[panel]}>
              <PanelBody panel={panel} models={models} />
            </nav>
          </div>
        </>
      )}
      <dialog
        ref={drawer}
        aria-label="فهرست اصلی"
        className={styles.drawer}
        onClose={close}
      >
        {mobile && (
          <>
            <div className={styles.drawerTop}>
              {panel ? (
                <button
                  aria-label="بازگشت به فهرست"
                  ref={back}
                  onClick={() => setPanel(null)}
                >
                  <ArrowRight />
                </button>
              ) : (
                <button
                  aria-label="جست‌وجوی خودرو"
                  onClick={() => setPanel("search")}
                >
                  <Search size={21} />
                </button>
              )}
              {panel ? <strong>{menus[panel]}</strong> : <Logo />}
              <button aria-label="بستن فهرست" onClick={close}>
                <X />
              </button>
            </div>
            <nav aria-label="منوی موبایل" key={panel ?? "index"}>
              {panel ? (
                <PanelBody panel={panel} models={models} />
              ) : (
                <MobileIndex show={setPanel} />
              )}
            </nav>
          </>
        )}
      </dialog>
    </header>
  );
}
function Logo() {
  return (
    <Link className="logo" href="/">
      <img src="/mark.svg" alt="گروه خودرویی حضرتی" width="134" height="46" />
    </Link>
  );
}
const nav = [
  ["/", "خانه"],
  ["/cars", "خودروها"],
  ["/services", "خدمات"],
  ["/deliveries", "تحویل‌ها"],
  ["/about", "درباره ما"],
  ["/contact", "تماس با ما"],
];
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Logo />
            <p>گروه خودرویی حضرتی اردبیل</p>
            <a href={instagram} target="_blank" rel="noopener" dir="ltr">
              @hazratigroup <ArrowUpLeft size={16} />
            </a>
          </div>
          <div>
            <strong>دسترسی سریع</strong>
            {nav.slice(1, 5).map(([url, label]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <strong>راهنمای مشتری</strong>
            <Link href="/saved">علاقه‌مندی‌ها</Link>
            <Link href="/compare">مقایسه خودروها</Link>
            <Link href="/guide">راهنمای انتخاب خودرو</Link>
            <Link href="/#buying">راهنمای خرید وارداتی</Link>
            <Link href="/guide#faq">پرسش‌های متداول</Link>
            <Link href="/inquiry">درخواست مشاوره</Link>
            <Link href="/services#after">خدمات پس از فروش</Link>
            <Link href="/privacy">حریم خصوصی</Link>
          </div>
          <div>
            <strong>ارتباط با ما</strong>
            <Link href="/contact">
              <MapPin size={17} /> اردبیل، خیابان جام‌جم، روبه‌روی بیمه آسیا
            </Link>
            {[tel, mobile, "09120037228"].map((num) => (
              <a key={num} href={"tel:" + num}>
                <Phone size={15} />
                <bdi dir="ltr">{fa(num)}</bdi>
              </a>
            ))}
          </div>
        </div>
        <div className="rights">
          <span>تمامی حقوق برای گروه خودرویی حضرتی محفوظ است.</span>
          <span dir="ltr">© HAZRATI GROUP</span>
        </div>
      </div>
    </footer>
  );
}
