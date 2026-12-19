import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync, cpSync } from "node:fs";
import { resolve } from "node:path";
const dir = process.env.HAZRATI_DATA || process.cwd() + "/var";
const dest = resolve(
  dir,
  "archives",
  new Date().toISOString().replaceAll(":", "-"),
);
mkdirSync(dest, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(dir + "/dealer.sqlite", { readOnly: true });
await backup(db, dest + "/dealer.sqlite");
db.close();
cpSync(dir + "/images", dest + "/images", { recursive: true });
console.log(dest);
