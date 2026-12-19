import { cars } from "../../lib/db";
import Saved from "./saved";
export const metadata = { title: "علاقه‌مندی‌ها", robots: { index: false } };
export default function Page() {
  return <Saved cars={cars()} />;
}
