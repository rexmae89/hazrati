import type { Car } from "./data";

export const groups = [
  { id: "light", title: "خودروی سواری", image: "landscape" },
  { id: "heavy", title: "خودروی سنگین", image: "volvo" },
];

export const uses = [
  {
    id: "city",
    heavy: false,
    title: "رفت‌وآمد شهری",
    focus: "دید راننده و تجهیزات پارک",
    hint: "پارک در فضای محدود و عبور از خیابان‌های شلوغ",
    question:
      "با احتساب آینه‌ها، عرض خودرو چقدر است و این تیپ کدام حسگرهای پارک را دارد؟",
  },
  {
    id: "family",
    heavy: false,
    title: "سفر خانوادگی",
    focus: "تعداد صندلی‌ها و فضای بار",
    hint: "جای کافی برای سرنشین‌ها، صندلی کودک و چمدان‌ها",
    question:
      "این تیپ چند صندلی دارد و با باز بودن ردیف آخر، چقدر فضا برای بار می‌ماند؟",
  },
  {
    id: "trail",
    heavy: false,
    title: "سفر و مسیر خارج از شهر",
    focus: "نوع انتقال قدرت و تجهیزات ایمنی",
    hint: "مسیرهای ناهموار و جاده‌های کوهستانی",
    question:
      "سیستم انتقال قدرت این تیپ چیست و برای حرکت در شیب چه امکاناتی دارد؟",
  },
  {
    id: "distance",
    heavy: true,
    title: "سفرهای طولانی ناوگان",
    focus: "کابین و آرایش محورها",
    hint: "راحتی راننده در مسیرهای چندروزه و تناسب با تریلر",
    question:
      "این کابین چه امکانات استراحتی دارد و آرایش محورها با تریلر من سازگار است؟",
  },
  {
    id: "freight",
    heavy: true,
    title: "حمل بار جاده‌ای",
    focus: "نسبت دیفرانسیل و توان کشنده",
    hint: "تطبیق مشخصات فنی با وزن بار و شیب مسیر",
    question: "نسبت دیفرانسیل و وزن مجاز ترکیبی برای بار و مسیر من مناسب است؟",
  },
  {
    id: "service",
    heavy: true,
    title: "جایگزینی کشنده با مدل کارکرده",
    focus: "سوابق سرویس موتور و گیربکس",
    hint: "ارزیابی کارکرد و هزینه‌های نگهداری پیش از خرید",
    question:
      "در صورت عرضه نسخه کارکرده، سوابق سرویس موتور و گیربکس و گزارش کارشناسی در دسترس است؟",
  },
];

export const plates = [
  {
    id: "national",
    title: "پلاک ملی",
    question:
      "امکان شماره‌گذاری ملی برای همین تیپ و سال ساخت تأیید شده است؟ هزینه نهایی با پلاک چقدر می‌شود؟",
  },
  {
    id: "free",
    title: "پلاک منطقه آزاد",
    question:
      "شرایط ثبت این مدل در منطقه مورد نظر من چیست و محدوده مجاز تردد آن کجاست؟",
  },
  {
    id: "unsure",
    title: "هنوز تصمیم نگرفته‌ام",
    question:
      "با توجه به شهر محل سکونت و مسیرهای من، کدام نوع پلاک قابل دریافت است و چه محدودیت‌هایی دارد؟",
  },
];

const defaults = new Map([
  ["land-cruiser", "trail"],
  ["x5-plus", "city"],
  ["outlander", "family"],
  ["fh-aero", "distance"],
  ["scania-450", "freight"],
  ["fh-500", "service"],
]);

export function adviceFor(car: Car) {
  const id = car.usage ?? defaults.get(car.id);
  return uses.find((u) => u.id === id && u.heavy === car.heavy);
}

export type GuideParams = {
  type?: string;
  usage?: string;
  question?: string;
  plate?: string;
};
export function readGuide(params: GuideParams) {
  const group = groups.find((g) => g.id === params.type);
  const usage =
    group &&
    uses.find(
      (u) => u.id === params.usage && u.heavy === (group.id === "heavy"),
    );
  const plate = usage && plates.find((p) => p.id === params.plate);
  const query = [
    group && "type=" + group.id,
    usage && "usage=" + usage.id,
    plate && "plate=" + plate.id,
  ]
    .filter(Boolean)
    .join("&");
  return { group, usage, plate, query };
}
export function guideNote(params: GuideParams) {
  const { group, usage, plate } = readGuide(params);
  if (group && usage && !plate && params.question === "1")
    return usage.question;
  if (!group || !usage || !plate) return "";
  return [
    group.title + " برای " + usage.title,
    plate.id === "unsure"
      ? "برای انتخاب نوع پلاک راهنمایی می‌خواهم."
      : "نوع پلاک درخواستی: " + plate.title,
    usage.question,
    plate.question,
  ].join("\n");
}
