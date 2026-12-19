import db, { cars, limited } from "../../lib/db";
import { topics, stages } from "../../lib/data";
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const fail = (error: string) => Response.json({ error }, { status: 400 });
  const raw = await req.text();
  if (raw.length > 5000) return fail("پیام طولانی است.");
  const data = await Promise.resolve()
    .then(() => JSON.parse(raw))
    .catch(() => null);
  if (!data || typeof data !== "object") return fail("اطلاعات نامعتبر است.");
  const field = (k: string) =>
    typeof data[k] === "string" ? data[k].trim() : "";
  const name = field("name"),
    topic = field("topic"),
    note = field("note");
  const phone = field("phone")
    .replace(/[۰-۹٠-٩]/g, (d: string) => String(d.charCodeAt(0) % 16))
    .replace(/[() -]/g, "")
    .replace(/^(\+98|0098)/, "0");
  if (!/^09\d{9}$/.test(phone))
    return fail("شماره همراه ۱۱ رقمی را با ۰۹ وارد کنید.");
  if (
    name.length < 2 ||
    name.length > 80 ||
    note.length > 1000 ||
    !topics.includes(topic) ||
    field("website")
  )
    return fail("نام و موضوع درخواست را بررسی کنید.");
  const models = cars();
  const extra = data.additional ?? [];
  if (!Array.isArray(extra) || extra.length > 2)
    return fail("حداکثر سه مدل را انتخاب کنید.");
  const selected = [
    ...new Set([...(field("car") ? [field("car")] : []), ...extra]),
  ].map((id) => models.find((c) => c.id === id));
  if (selected.some((c) => !c))
    return fail("این مدل تغییر کرده است. صفحه را تازه کنید.");
  if (limited("phone" + phone, 4) || limited("allLeads", 100))
    return fail(
      "درخواست‌های زیادی ثبت شده است. لطفاً ده دقیقه دیگر تلاش کنید یا با نمایشگاه تماس بگیرید.",
    );
  const result = db
    .prepare(
      "insert into leads(created,name,phone,topic,car,note,source,stage) values(?,?,?,?,?,?,?,?)",
    )
    .run(
      Date.now(),
      name,
      phone,
      topic,
      selected.map((c) => c?.name).join("، "),
      note,
      field("source").slice(0, 150),
      stages[0],
    );
  return Response.json({ code: Number(result.lastInsertRowid) + 1000 });
}
