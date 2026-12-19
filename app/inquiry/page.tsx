import { selectedQuestions } from "../../lib/buying";
import { cars } from "../../lib/db";
import { topics } from "../../lib/data";
import { guideNote, type GuideParams } from "../../lib/guide";
import Form from "./form";
export const metadata = { title: "درخواست مشاوره و استعلام" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<
    GuideParams & {
      car?: string;
      topic?: string;
      with?: string;
      article?: string;
      ask?: string | string[];
    }
  >;
}) {
  const params = await searchParams;
  const { car, topic, with: other } = params;
  const note =
    guideNote(params) || selectedQuestions(params.article, params.ask);
  const list = cars()
    .filter((c) => c.status !== "تحویل‌شده" || c.id === car)
    .map(({ id, name, heavy, photo }) => ({ id, name, heavy, photo }));
  const additional =
    typeof other === "string" && list.some((c) => c.id === car)
      ? Array.from(new Set(other.split(",")))
          .filter((v) => v !== car && list.some((c) => c.id === v))
          .slice(0, 2)
      : [];
  const start = topics[Number(topic)] ? Number(topic) : 0;
  return (
    <Form
      key={start + "-" + car + additional.join() + note}
      initialNote={note}
      additional={additional}
      start={start}
      cars={list}
      id={list.find((c) => c.id === car)?.id}
    />
  );
}
