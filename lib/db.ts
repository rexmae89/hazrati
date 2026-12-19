import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { Car, initial, deliveries } from "./data";
export const dir = process.env.HAZRATI_DATA || process.cwd() + "/var";
mkdirSync(dir + "/images", { recursive: true });
const db = new DatabaseSync(dir + "/dealer.sqlite");
db.exec(`PRAGMA journal_mode=WAL;
 PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS cars(id TEXT PRIMARY KEY, payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, created INTEGER, name TEXT, phone TEXT, topic TEXT, car TEXT, note TEXT, source TEXT, stage TEXT);
 CREATE TABLE IF NOT EXISTS events(created INTEGER, event TEXT);
 CREATE TABLE IF NOT EXISTS config(id TEXT PRIMARY KEY,value TEXT);
 CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, expires INTEGER,version TEXT);
 CREATE TABLE IF NOT EXISTS throttles(key TEXT PRIMARY KEY,n INTEGER,expires INTEGER);`);
for (const c of initial)
  db.prepare("INSERT OR IGNORE INTO cars VALUES(?,?)").run(
    c.id,
    JSON.stringify(c),
  );
export default db;
export function cars(all = false): Car[] {
  return db
    .prepare("select * from cars order by rowid")
    .all()
    .map((row) => JSON.parse(String(row.payload)))
    .filter((c) => all || !c.hidden);
}
export function setting(key: string, fallback = "") {
  return String(
    db.prepare("select value from config where id=?").get(key)?.value ??
      fallback,
  );
}
export function reports(): typeof deliveries {
  return JSON.parse(setting("reports", JSON.stringify(deliveries)));
}
export function creds() {
  return existsSync(dir + "/password")
    ? readFileSync(dir + "/password", "utf8").trim()
    : "";
}
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function auth() {
  const key = (await cookies()).get("hz_session")?.value;
  const pass = creds();
  return !!(
    key &&
    pass &&
    db
      .prepare(
        "select hash from sessions where hash=? and expires>? and version=?",
      )
      .get(hash(key), Date.now(), hash(pass))
  );
}
export function limited(key: string, n: number) {
  db.prepare("delete from throttles where expires<?").run(Date.now());
  const row = db
    .prepare(
      "insert into throttles values(?,1,?) on conflict(key) do update set n=n+1 returning n",
    )
    .get(hash(key), Date.now() + 600000);
  return Number(row?.n) > n;
}
