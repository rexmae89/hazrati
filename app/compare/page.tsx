import { cars } from "../../lib/db";
import { readGuide, type GuideParams } from "../../lib/guide";
import Compare from "./compare";
export const metadata = { title: "مقایسه خودروها", robots: { index: false } };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<GuideParams & { models?: string }>;
}) {
  const params = await searchParams;
  const { models } = params;
  const { plate, query } = readGuide(params);
  const list = cars().filter((c) => c.status !== "تحویل‌شده");
  const ids =
    typeof models === "string"
      ? [...new Set(models.split(","))]
          .filter((id) => list.some((c) => c.id === id))
          .slice(0, 3)
      : [];
  return (
    <Compare
      key={ids.join(",")}
      cars={list}
      initial={ids}
      context={plate ? "&" + query : ""}
      shared={typeof models === "string"}
    />
  );
}
