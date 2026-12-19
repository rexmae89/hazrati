import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const dir = process.env.HAZRATI_DATA || process.cwd() + "/var";
const password = readFileSync(0, "utf8").trim();
if (password.length < 12)
  throw new Error("Provide at least 12 characters on stdin");
mkdirSync(dir, { recursive: true });
const salt = randomBytes(16).toString("hex");
writeFileSync(
  dir + "/password",
  salt + ":" + scryptSync(password, salt, 64).toString("hex"),
  { mode: 0o600 },
);
console.log("Password saved. All prior sessions invalidated.");
