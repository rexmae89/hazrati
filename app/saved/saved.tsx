"use client";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { useChoices } from "../selection";
import { Card } from "../catalog";
import { Car } from "../../lib/data";
export default function Saved({ cars }: { cars: Car[] }) {
  const { saved, ready } = useChoices();
  const list = cars.filter((c) => saved.includes(c.id));
  return (
    <section className="wrap page saved">
      <div className="sectionTop">
        <h1>علاقه‌مندی‌ها</h1>
        <Link className="more" href="/cars">
          همه خودروها <ArrowLeft size={18} />
        </Link>
      </div>
      {!ready ? (
        <p>در حال بارگذاری…</p>
      ) : list.length ? (
        <>
          <p>این خودروها در همین مرورگر ذخیره شده‌اند.</p>
          <div className="grid">
            {list.map((c) => (
              <Card key={c.id} c={c} />
            ))}
          </div>
        </>
      ) : (
        <div className="zero">
          <Heart size={34} />
          <h2>هنوز خودرویی ذخیره نکرده‌اید</h2>
          <p>با لمس قلب روی هر خودرو، آن را به این فهرست اضافه کنید.</p>
          <Link className="btn dark" href="/cars">
            مشاهده خودروها <ArrowLeft size={18} />
          </Link>
        </div>
      )}
    </section>
  );
}
