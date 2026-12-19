import db, { cars, limited } from "../../../lib/db";
export async function POST(req: Request) {
  const event = await req.text();
  if (
    ![
      "تماس تلفنی",
      "مشاهده فرم",
      "خانه",
      "راهنمای انتخاب",
      "مشاوره از راهنما",
      "مقایسه خودروها",
      "علاقه‌مندی‌ها",
      "فهرست خودروها",
      ...cars().map((c) => "خودرو " + c.id),
    ].includes(event) ||
    limited("metrics", 5000)
  )
    return new Response(null, { status: 400 });
  db.prepare("insert into events values(?,?)").run(Date.now(), event);
  db.prepare("delete from events where created<?").run(
    Date.now() - 30 * 86400000,
  );
  return new Response(null, { status: 204 });
}
