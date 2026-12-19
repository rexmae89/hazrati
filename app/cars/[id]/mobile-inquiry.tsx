"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { tel } from "../../../lib/data";
export default function MobileInquiry({
  href,
  delivered,
}: {
  href: string;
  delivered: boolean;
}) {
  const [show, set] = useState(false);
  useEffect(() => {
    const actions = document.getElementById("modelActions");
    const footer = document.querySelector("footer");
    if (!actions || !footer || !window.IntersectionObserver) return;
    const update = () => {
      set(
        actions.getBoundingClientRect().bottom <= 0 &&
          footer.getBoundingClientRect().top >= window.innerHeight,
      );
    };
    const observer = new IntersectionObserver(update);
    observer.observe(actions);
    observer.observe(footer);
    return () => observer.disconnect();
  }, [href]);
  if (!show) return null;
  return (
    <aside className="mobileInquiry" aria-label="ارتباط با نمایشگاه">
      <Link href={href} className="btn dark">
        {delivered ? "درخواست مدل مشابه" : "استعلام قیمت و موجودی"}
        <ArrowLeft size={17} />
      </Link>
      <a className="btn line" href={"tel:" + tel} aria-label="تماس با نمایشگاه">
        <Phone size={18} />
      </a>
    </aside>
  );
}
