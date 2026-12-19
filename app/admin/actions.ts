"use server";
import {
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth, creds, dir, cars, hash, limited, reports } from "../../lib/db";
import db from "../../lib/db";
import { Car, statusList, stages, services, faq } from "../../lib/data";
import { uses } from "../../lib/guide";
import sharp from "sharp";
const field = (f: FormData, k: string) =>
  String(f.get(k) || "")
    .trim()
    .slice(0, 2500);
export async function login(f: FormData) {
  const [salt, saved] = creds().split(":");
  if (
    !saved ||
    limited("login", 10) ||
    !timingSafeEqual(
      scryptSync(field(f, "password"), salt, 64),
      Buffer.from(saved, "hex"),
    )
  )
    redirect("/admin?error=login");
  const token = randomBytes(32).toString("hex");
  db.prepare("delete from sessions where expires<?").run(Date.now());
  db.prepare("insert into sessions values(?,?,?)").run(
    hash(token),
    Date.now() + 8 * 3600000,
    hash(creds()),
  );
  (await cookies()).set("hz_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 28800,
    path: "/admin",
  });
  redirect("/admin");
}
export async function logout() {
  const jar = await cookies();
  db.prepare("delete from sessions where hash=?").run(
    hash(jar.get("hz_session")?.value || ""),
  );
  jar.set("hz_session", "", { path: "/admin", maxAge: 0 });
  redirect("/admin");
}
async function check() {
  if (!(await auth())) redirect("/admin");
}
export async function updateLead(f: FormData) {
  await check();
  const id = field(f, "id"),
    stage = field(f, "stage");
  if (stages.includes(stage))
    db.prepare("update leads set stage=? where id=?").run(stage, id);
  if (f.get("erase") === "yes")
    db.prepare("delete from leads where id=?").run(id);
  redirect("/admin?ok=1");
}
function hasImage(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}
async function storeImage(image: File) {
  if (
    image.size > 5 * 1024 * 1024 ||
    !["image/jpeg", "image/webp", "image/png"].includes(image.type)
  )
    redirect("/admin?error=image");
  try {
    const name = randomUUID() + ".webp";
    await sharp(await image.arrayBuffer(), { limitInputPixels: 40000000 })
      .rotate()
      .resize({ width: 1800, withoutEnlargement: true })
      .webp({ quality: 89 })
      .toFile(dir + "/images/" + name);
    return "/media/" + name;
  } catch {
    redirect("/admin?error=image");
  }
}
export async function saveCar(f: FormData) {
  await check();
  const old = cars(true).find((c) => c.id === field(f, "id"));
  const id = old?.id || randomUUID();
  const files = f.getAll("gallery").filter(hasImage);
  const keep = (old?.gallery ?? []).filter(
    (src) => !f.getAll("discard").includes(src),
  );
  const image = f.get("image");
  if (
    keep.length + files.length > 6 ||
    files.reduce(
      (total, file) => total + file.size,
      hasImage(image) ? image.size : 0,
    ) >
      5 * 1024 * 1024
  )
    redirect("/admin?error=image");
  const photo = hasImage(image) ? await storeImage(image) : old?.photo || "";
  const gallery = [...keep];
  for (const file of files) gallery.push(await storeImage(file));
  const c: Car = {
    id,
    photo,
    gallery,
    updated: new Date().toISOString(),
    hidden: f.has("hidden"),
    heavy: f.has("heavy"),
    usage: field(f, "usage"),
    name: field(f, "name"),
    en: field(f, "en"),
    brand: field(f, "brand"),
    body: field(f, "body"),
    info: field(f, "info"),
    details: field(f, "details"),
    market: field(f, "market"),
    year: field(f, "year"),
    price: field(f, "price"),
    status: field(f, "status"),
  };
  if (
    (c.price && !/^[۰-۹0-9٬,، ]+$/.test(c.price)) ||
    !photo ||
    !c.name ||
    !c.brand ||
    !c.body ||
    !c.en ||
    !c.details ||
    (c.usage && !uses.some((u) => u.id === c.usage && u.heavy === c.heavy)) ||
    !statusList.includes(c.status)
  )
    redirect("/admin?error=car");
  db.prepare(
    "insert into cars values(?,?) on conflict(id) do update set payload=excluded.payload",
  ).run(id, JSON.stringify(c));
  redirect("/admin?ok=1");
}
export async function content(f: FormData) {
  await check();
  const keys = [
    "about",
    "hours",
    ...services.map((_, i) => "service" + i),
    ...faq.map((_, i) => "faq" + i),
  ];
  for (const key of keys) {
    const value = field(f, key);
    if (value)
      db.prepare("insert or replace into config values(?,?)").run(key, value);
    else db.prepare("delete from config where id=?").run(key);
  }
  redirect("/admin?ok=1");
}
export async function report(f: FormData) {
  await check();
  const list = reports();
  const previous = field(f, "previous");
  const index = list.findIndex((item) => item.url === previous);
  if (previous && index < 0) redirect("/admin?error=report");
  if (f.has("remove")) {
    if (index < 0) redirect("/admin?error=report");
    list.splice(index, 1);
  } else {
    const url = field(f, "url"),
      name = field(f, "name"),
      note = field(f, "note");
    if (
      !/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[\w-]+\/?(?:\?.*)?$/.test(
        url,
      ) ||
      !name ||
      !note ||
      list.some((item, i) => i !== index && item.url === url)
    )
      redirect("/admin?error=report");
    const type = field(f, "type");
    const carId = field(f, "carId");
    if (
      (type !== "heavy" && type !== "light") ||
      (carId &&
        !cars().some((c) => c.id === carId && c.heavy === (type === "heavy")))
    )
      redirect("/admin?error=report");
    const file = f.get("cover");
    const old = list[index];
    const cover = hasImage(file)
      ? await storeImage(file)
      : f.has("discard")
        ? undefined
        : old?.cover;
    list.splice(Math.max(0, index), old ? 1 : 0, {
      id: old?.id ?? randomUUID(),
      url,
      name,
      note,
      cover,
      type,
      carId,
    });
  }
  db.prepare("insert or replace into config values(?,?)").run(
    "reports",
    JSON.stringify(list),
  );
  redirect("/admin?ok=1");
}
