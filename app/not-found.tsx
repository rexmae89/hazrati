import Link from "next/link";
export default function Missing() {
  return (
    <section className="page wrap copy">
      <h1>صفحه پیدا نشد</h1>
      <p>ممکن است نشانی تغییر کرده باشد.</p>
      <Link className="btn dark" href="/cars">
        فهرست خودروها
      </Link>
    </section>
  );
}
