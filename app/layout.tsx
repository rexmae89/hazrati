import { Selection } from "./selection";
import { cars } from "../lib/db";

import { Metrics } from "./metrics";
import "@fontsource-variable/vazirmatn";
import "./style.css";
import "./shopping.css";
import "./brand.css";
import { Header, Footer } from "./nav";
export const dynamic = "force-dynamic";
export const metadata = {
  metadataBase: process.env.SITE_URL
    ? new URL(process.env.SITE_URL)
    : undefined,
  title: {
    default: "گروه خودرویی حضرتی | واردات خودروهای سبک و سنگین در اردبیل",
    template: "%s | گروه خودرویی حضرتی",
  },
  description:
    "بررسی مدل‌های سواری و کشنده، استعلام شرایط تأمین خودرو در مناطق آزاد و سرزمین اصلی و هماهنگی بازدید در اردبیل.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const models = cars()
    .filter((c) => c.status !== "تحویل‌شده")
    .map(({ id, name, photo, en, body, brand, year, info }) => ({
      id,
      name,
      photo,
      en,
      body,
      brand,
      year,
      info,
    }));
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">
          رفتن به محتوا
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "AutoDealer",
              name: "گروه خودرویی حضرتی اردبیل",
              telephone: "+984533814010",
              url: process.env.SITE_URL,
              sameAs: ["https://www.instagram.com/hazratigroup/"],
              address: {
                "@type": "PostalAddress",
                addressLocality: "اردبیل",
                addressCountry: "IR",
                streetAddress: "خیابان جام‌جم، روبه‌روی بیمه آسیا",
              },
            }),
          }}
        />
        <Metrics />
        <Selection available={models}>
          <Header models={models} />
          <main id="main">{children}</main>
          <Footer />
        </Selection>
      </body>
    </html>
  );
}
