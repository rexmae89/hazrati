import { Catalog } from "../catalog";
import { cars } from "../../lib/db";
export const metadata = { title: "خودروهای سواری و سنگین" };
export default function Page() {
  return <Catalog list={cars()} />;
}
