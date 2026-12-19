import { chromium } from "playwright-core";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const env = {
  ...process.env,
  HAZRATI_DATA: mkdtempSync(join(tmpdir(), "hz-test-")),
};
const pw = randomBytes(24).toString("hex");
execFileSync(process.execPath, ["scripts/password.mjs"], { input: pw, env });
const url = "http://localhost:3145";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3145", "-H", "127.0.0.1"],
  { env, stdio: "inherit" },
);
let b;
try {
  b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (let i = 0; i < 35; i++) {
    if (await fetch(url).catch(() => null)) break;
    await new Promise((r) => setTimeout(r, 150));
  }
  const goto = async (s) => {
    const res = await p.goto(url + s);
    assert.equal(res.status(), 200, s);
    await p.waitForLoadState("networkidle");
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + s,
    );
  };
  await goto("/");
  const showcase = p.getByRole("region", { name: "معرفی خودروها" });
  await showcase
    .getByText(/منطقه آزاد اردبیل/)
    .filter({ visible: true })
    .waitFor();
  assert.equal(await showcase.locator('[aria-haspopup="dialog"]').count(), 0);
  await showcase.getByRole("button", { name: "Mitsubishi Outlander" }).click();
  await showcase
    .getByText(/مقایسهٔ تیپ‌ها و شرایط خرید در مناطق آزاد/)
    .waitFor();
  assert.equal(
    await p
      .getByRole("link", { name: "درخواست بازدید", exact: true })
      .getAttribute("href"),
    "/inquiry?car=outlander&topic=3",
  );
  await showcase.getByRole("button", { name: "Toyota Land Cruiser" }).click();
  await p.getByLabel("تصویر بعدی").click();
  await p.getByRole("link", { name: "مشخصات Volvo FH Aero" }).click();
  await p.waitForURL("**/cars/fh-aero");
  await p.locator(".galleryNav button[aria-label='تصویر بعد']").click();
  assert.equal(
    await p.locator(".gallery img").getAttribute("src"),
    "/images/fh-aero.webp",
  );
  await p.locator(".modelSpecs").scrollIntoViewIfNeeded();
  await p.evaluate(() =>
    document
      .querySelector(".modelSpecs")
      .scrollIntoView({ behavior: "instant" }),
  );
  await p.locator(".mobileInquiry").waitFor();
  await p.getByRole("link", { name: "از کارشناس بپرسید" }).click();
  await p.locator("textarea[name=note]").waitFor();
  assert.match(await p.locator("[name=note]").inputValue(), /تریلر/);
  assert.equal(await p.locator("[name=car]").inputValue(), "fh-aero");
  await goto("/deliveries");
  const posts = p.getByRole("button", { name: /^نمایش گزارش/ });
  assert.equal(await posts.count(), 4);
  await p.getByRole("button", { name: "سنگین", exact: true }).click();
  assert.equal(await posts.count(), 2);
  await posts.first().click();
  const viewer = p.getByRole("dialog");
  await viewer.getByText("بارگیری کشنده‌ها", { exact: true }).waitFor();
  await p.keyboard.press("ArrowLeft");
  await viewer.getByText("ولوو اف‌اچ", { exact: true }).waitFor();
  await p.keyboard.press("Escape");
  await viewer.waitFor({ state: "hidden" });
  await p.getByRole("button", { name: "سواری", exact: true }).click();
  await posts.first().click();
  assert.equal(await p.locator("iframe").count(), 0);
  assert.equal(
    await viewer
      .getByRole("link", { name: "باز کردن در اینستاگرام" })
      .getAttribute("href"),
    "https://www.instagram.com/p/Dgr_TEvsWfK/",
  );
  // Keep the third-party player offline. Test the user gesture and embed target.
  await p.route("https://www.instagram.com/**", (r) =>
    r.fulfill({ status: 200, body: "", contentType: "text/html" }),
  );
  await viewer.getByRole("button", { name: "نمایش پست در سایت" }).click();
  assert.equal(
    await viewer.locator("iframe").getAttribute("src"),
    "https://www.instagram.com/p/Dgr_TEvsWfK/embed/",
  );
  await viewer.getByRole("button", { name: "بازگشت به کاور" }).click();
  await viewer.getByRole("link", { name: "مشخصات خودرو" }).click();
  await p.waitForURL("**/cars/outlander");
  await p.getByRole("link", { name: "مقایسه با مدل‌های هم‌گروه" }).click();
  await p.locator(".matrix thead").waitFor();
  assert.equal(await p.locator(".matrix thead th").count(), 3);
  console.log(
    "PASS model links, mobile inquiry, suggested question, gallery filters, dialog and consent-gated embed URL",
  );
  await goto("/");
  await p.getByLabel("تصویر بعدی").click();
  await p.locator(".slide1").waitFor();
  await p.getByRole("button", { name: "سنگین", exact: true }).click();
  assert.equal(await p.locator(".card").count(), 3);
  await p.locator(".catalog .more").click();
  await p.getByLabel("جستجوی خودرو").fill("ولوو");
  assert.equal(await p.locator(".card").count(), 2);
  await p.locator(".cardMain").first().click();
  await p.getByRole("link", { name: "استعلام این خودرو" }).click();
  await p.locator("input[name=name]").fill("آزمون");
  await p.locator("input[name=phone]").fill("۰۹۱۲");
  await p.locator("form button").click();
  await p
    .locator("form [role=alert]")
    .filter({ hasText: "شماره همراه ۱۱ رقمی" })
    .waitFor();
  await p.locator("input[name=phone]").fill("۰۹۱۲۰۰۰۰۰۰۰");
  await p.locator("input[name=count]").fill("2");
  await p.locator("form button").click();
  await p.locator("#thanks").waitFor();
  console.log("PASS mobile catalog, validation, inquiry");
  await goto("/cars");
  await p.getByLabel("نوع عرضه").selectOption("مناطق آزاد");
  assert.equal(await p.locator(".card").count(), 6);
  await p.locator('a[href="/cars/elantra"]').first().click();
  await p.getByRole("heading", { name: "هیوندای النترا", level: 1 }).waitFor();
  await goto("/cars");
  const search = p.getByLabel("جستجوی خودرو");
  for (let n = 0; n < 3; n++) {
    await search.fill("");
    await search.pressSequentially("اوتلندر");
    assert.equal(await search.inputValue(), "اوتلندر");
    assert.equal(new URL(p.url()).searchParams.get("q"), "اوتلندر");
  }
  await p.locator(".card").getByText("میتسوبیشی اوتلندر").waitFor();
  assert.equal(await p.locator(".card").count(), 1);
  await p.locator(".favorite").first().click();
  await p.locator(".savedLink").click();
  await p.waitForURL("**/saved");
  await p.reload({ waitUntil: "networkidle" });
  await p.locator(".saved .cardMain").waitFor();
  await p.locator(".saved .choose").click();
  await p.locator(".tray a").click();
  await p.getByLabel("افزودن خودرو به مقایسه").selectOption("land-cruiser");
  await p.getByLabel("افزودن خودرو به مقایسه").selectOption("x5-plus");
  await p.locator(".matrix thead th").nth(2).waitFor();
  await p.reload({ waitUntil: "networkidle" });
  assert.equal(await p.locator(".matrix thead th").count(), 3);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.getByText("فقط تفاوت‌ها").click();
  assert.equal(await p.getByText("وضعیت عرضه", { exact: true }).count(), 0);
  await p.getByRole("link", { name: "مشاوره برای این مدل‌ها" }).click();
  await p.locator("input[name=name]").fill("مقایسه‌کننده");
  await p.locator("input[name=phone]").fill("۰۹۱۲۰۰۰۰۰۰۱");
  await p
    .locator("form button[type=submit], form button:not([type])")
    .last()
    .click();
  await p.locator("#thanks").waitFor();
  console.log("PASS saved cars, comparison, share URL, combined request");
  await goto("/cars");
  await p.getByLabel("جستجوی خودرو").fill("٤٥٠ اسكانيا");
  assert.equal(await p.locator(".card").count(), 1);
  await p.locator('.card a[href="/cars/scania-450"]').waitFor();
  await p.getByRole("link", { name: "راهنمای انتخاب", exact: true }).click();
  await p.getByRole("link", { name: "خودروی سواری", exact: true }).click();
  await p.getByRole("link", { name: /سفر خانوادگی/ }).click();
  await p.getByRole("link", { name: "پلاک منطقه آزاد", exact: true }).click();
  await p
    .getByRole("heading", { level: 1, name: "میتسوبیشی اوتلندر" })
    .waitFor();
  await p.reload({ waitUntil: "networkidle" });
  const resultURL = p.url();
  await p.getByRole("link", { name: /مشخصات خودرو/ }).click();
  await p.getByRole("link", { name: "استعلام این خودرو" }).click();
  await p.locator("textarea[name=note]").waitFor();
  assert.match(await p.locator("[name=note]").inputValue(), /پلاک منطقه آزاد/);
  assert.equal(await p.locator("[name=car]").inputValue(), "outlander");
  await p.goto(resultURL, { waitUntil: "networkidle" });
  await p.getByRole("link", { name: "مقایسه با ۲ مدل دیگر" }).click();
  await p.getByRole("link", { name: "مشاوره برای این مدل‌ها" }).click();
  await p.locator("textarea[name=note]").waitFor();
  assert.equal(await p.locator(".also button").count(), 2);
  assert.match(await p.locator("[name=note]").inputValue(), /سفر خانوادگی/);
  await goto("/guide?type=heavy&usage=family&plate=national");
  await p.getByRole("link", { name: /حمل بار جاده‌ای/ }).click();
  await p.getByRole("link", { name: "پلاک ملی", exact: true }).click();
  await p.getByRole("heading", { level: 1, name: "اسکانیا ۴۵۰" }).waitFor();
  await p.getByRole("link", { name: "مرحله قبل" }).click();
  await p.getByRole("link", { name: "هنوز تصمیم نگرفته‌ام" }).click();
  await p.getByRole("link", { name: "مشاوره با این پرسش‌ها" }).click();
  await p.locator("[name=count]").waitFor();
  const note = p.locator("textarea[name=note]");
  assert.match(await note.inputValue(), /انتخاب نوع پلاک/);
  await note.fill((await note.inputValue()) + "\nآزمون ویرایش پرسش");
  await p.locator("input[name=name]").fill("مشتری راهنما");
  await p.locator("input[name=phone]").fill("۰۹۱۲۰۰۰۰۰۰۲");
  await p.getByRole("button", { name: "ثبت درخواست" }).click();
  await p.locator("#thanks").waitFor();
  console.log(
    "PASS multilingual search, guide and inquiry via details, comparison and direct paths",
  );
  await goto("/admin");
  await p.locator("input[name=password]").fill(pw);
  await p.locator("form button").click();
  await p
    .locator("summary")
    .filter({ hasText: "مقایسه‌کننده" })
    .filter({ hasText: "میتسوبیشی اوتلندر، تویوتا لندکروزر، چانگان X5 پلاس" })
    .waitFor();

  const guideLead = p.locator("details").filter({ hasText: "مشتری راهنما" });
  await guideLead.locator("summary").click();
  await guideLead.getByText(/آزمون ویرایش پرسش/).waitFor();
  await guideLead.locator("summary").click();
  await p.locator("summary").filter({ hasText: "آزمون" }).click();
  await p.getByText("تعداد: 2", { exact: false }).waitFor();
  await p.locator("[name=stage]:visible").selectOption({ index: 1 });
  await p.getByRole("button", { name: "ذخیره وضعیت" }).click();
  await p.waitForURL("**/admin?ok=1");
  await p.reload({ waitUntil: "networkidle" });
  await p
    .locator("summary")
    .filter({ hasText: /آزمون.*در حال پیگیری/ })
    .waitFor();
  const editor = p.locator("details").filter({
    has: p.locator("summary").filter({ hasText: "بارگیری کشنده‌ها" }),
  });
  await editor.locator("summary").click();
  await editor.locator("[name=note]").fill("توضیح آزمایشی گزارش");
  await editor.locator("[name=carId]").selectOption("fh-aero");
  await editor.getByRole("button", { name: "ذخیره گزارش" }).click();
  await p
    .locator("summary")
    .filter({ hasText: "توضیح آزمایشی گزارش" })
    .waitFor();
  await goto("/deliveries");
  await p.getByRole("button", { name: "سنگین", exact: true }).click();
  const changed = posts.filter({ hasText: "توضیح آزمایشی گزارش" });
  assert.equal(
    await changed.locator("img").getAttribute("src"),
    "/images/Dgt12XYM-YG.jpg",
  );
  await changed.click();
  assert.equal(
    await viewer
      .getByRole("link", { name: "مشخصات خودرو" })
      .getAttribute("href"),
    "/cars/fh-aero",
  );
  console.log("PASS report update, car link and cover preservation");
  await goto("/admin");
  const item = p
    .locator("details")
    .filter({
      has: p.locator("summary").filter({ hasText: "تویوتا لندکروزر" }),
    })
    .last();
  await item.locator("summary").click();
  assert.equal(await item.locator("[name=usage]").inputValue(), "trail");
  await item.locator("[name=usage]").selectOption("");
  await item.locator("[name=status]").selectOption("موجود");
  await item
    .locator("[name=image]")
    .setInputFiles("public/images/land-cruiser.webp");
  await item
    .locator("[name=gallery]")
    .setInputFiles([
      "public/images/landscape.webp",
      "public/images/interior.webp",
    ]);
  await item.locator("button").click();
  await p.waitForURL("**/admin?ok=1", { timeout: 15000 });
  await goto("/cars/land-cruiser");
  await p.locator("dd").getByText("موجود").waitFor();
  assert(
    await p
      .locator(".gallery img")
      .evaluate((i) => i.naturalWidth > 0 && i.src.includes("/media/")),
  );
  await p.locator(".zoom").click();
  await p.keyboard.press("ArrowLeft");
  assert.notEqual(
    await p.locator("dialog img").getAttribute("src"),
    await p.locator(".thumbs img").first().getAttribute("src"),
  );
  await p.keyboard.press("Escape");
  assert.equal(await p.locator(".thumbs img").count(), 3);
  await goto("/guide?type=light&usage=trail&plate=free");
  await p
    .getByRole("heading", { name: "برای این کاربری مدلی ثبت نشده" })
    .waitFor();
  assert.equal(await p.locator('a[href*="car=land-cruiser"]').count(), 0);
  console.log("PASS login, lead, status, image upload and readback");
  for (const route of [
    "/cars",
    "/services",
    "/guide",
    "/about",
    "/contact",
    "/inquiry",
    "/deliveries",
    "/privacy",
  ])
    await goto(route);
  const touch = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  touch.on("pageerror", (e) => errors.push(e.message));
  const client = await touch.context().newCDPSession(touch);
  async function swipe(x, y, dx, dy) {
    for (let i = 0; i < 8; i++) {
      await client.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : i === 7 ? "touchEnd" : "touchMove",
        touchPoints:
          i === 7 ? [] : [{ x: x + (dx * i) / 6, y: y + (dy * i) / 6 }],
      });
    }
  }
  await touch.goto(url, { waitUntil: "networkidle" });
  const shots = touch.locator("main section").first().locator("picture img");
  assert.ok(
    await shots.evaluateAll(
      (images) =>
        images.length === 6 &&
        images.every(
          (img) =>
            img.currentSrc.endsWith("-mobile.webp") && img.naturalWidth > 0,
        ),
    ),
  );
  await swipe(310, 280, -220, 2);
  await touch.locator(".slide1").waitFor();
  await swipe(285, 510, -95, -310);
  await touch.waitForFunction(() => window.scrollY > 0);
  assert.equal(
    await touch
      .locator("a[aria-label='مشخصات Volvo FH Aero']")
      .getAttribute("href"),
    "/cars/fh-aero",
  );
  await touch.goto(url + "/cars/outlander", { waitUntil: "networkidle" });
  await swipe(65, 322, 230, 10);
  await touch
    .locator('.gallery img[src="/images/outlander.webp"]')
    .waitFor({ timeout: 5000 });
  assert.equal(await touch.locator("dialog[open]").count(), 0);
  await touch.close();
  await p.setViewportSize({ width: 701, height: 990 });
  await goto("/");
  await goto("/about");
  await p.setViewportSize({ width: 1440, height: 940 });
  await goto("/deliveries");
  await goto("/cars/outlander");
  console.log("PASS touch gestures and reduced motion");
  await goto("/");
  const header = p.locator("header");
  const button = (name) => header.getByRole("button", { name, exact: true });
  const panel = p.locator("#catalog-menu");
  async function openCatalog() {
    const link = header.getByRole("link", { name: "خودروها", exact: true });
    assert.equal(await link.getAttribute("href"), "/cars");
    await link.click();
    await p.waitForURL(url + "/cars");
    await p
      .locator(".resultMeta")
      .getByText("۱۲ خودرو", { exact: true })
      .waitFor();
    assert.equal(await p.locator("#catalog .grid > *").count(), 12);
    assert.equal(await panel.count(), 0);
  }
  await openCatalog();
  await p
    .locator("#catalog")
    .getByRole("button", { name: "سنگین", exact: true })
    .click();
  await p
    .locator(".resultMeta")
    .getByText("۳ خودرو", { exact: true })
    .waitFor();
  await openCatalog();
  await button("جست‌وجوی خودرو").click();
  await panel.getByRole("link", { name: "ولوو", exact: true }).click();
  await p.waitForURL("**/cars?brand=*");
  await p
    .locator(".resultMeta")
    .getByText("۲ خودرو", { exact: true })
    .waitFor();
  assert.equal(await p.getByLabel("همه برندها").inputValue(), "ولوو");
  assert.equal(await p.locator("#catalog .grid > *").count(), 2);
  await button("جست‌وجوی خودرو").click();
  await panel.locator("input").fill("٤٥٠ اسكانيا");
  await panel.locator('a[href="/cars/scania-450"]').waitFor();
  assert.equal(await panel.locator('a[href^="/cars/"]').count(), 1);
  await p.keyboard.press("Escape");
  await panel.waitFor({ state: "detached" });
  assert(
    await button("جست‌وجوی خودرو").evaluate(
      (el) => document.activeElement === el,
    ),
  );
  await button("خرید و سفارش").click();
  await panel.locator('a[href="/buying/costs"]').click();
  await p.waitForURL("**/buying/costs");
  await p.locator('input[name=ask][value="1"]').uncheck();
  await p.getByRole("button", { name: "ادامه در فرم مشاوره" }).click();
  await p.waitForURL("**/inquiry?article=costs*");
  const noteText = await p.locator("textarea[name=note]").inputValue();
  assert.match(noteText, /مبنای محاسبه/);
  assert.match(noteText, /جمع برآورد/);
  assert.doesNotMatch(noteText, /بیمه/);
  await goto("/buying/plates");
  await goto("/buying/handover");
  console.log(
    "PASS model menu, brand filter, search, keyboard and buying guides",
  );
  await p.setViewportSize({ width: 390, height: 844 });
  await goto("/");
  await button("فهرست").click();
  await button("خدمات").click();
  await header.locator('dialog a[href="/services#after"]').waitFor();
  await button("بازگشت به فهرست").click();
  await openCatalog();
  assert.equal(await header.locator("dialog[open]").count(), 0);
  await button("فهرست").click();
  await button("جست‌وجوی خودرو").click();
  await header.getByRole("searchbox").fill("Toyota");
  await header.locator('dialog a[href="/cars/land-cruiser"]').waitFor();
  await button("بستن فهرست").click();
  await header.locator("dialog").waitFor({ state: "hidden" });
  console.log("PASS mobile navigation");
  assert.deepEqual(errors, []);
  console.log("PASS public pages");
} finally {
  await b?.close();
  server.kill();
}
