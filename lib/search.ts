import type { Car } from "./data";
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ك/g, "ک")
    .replace(/ي/g, "ی")
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
    .replace(/[أإآ]/g, "ا")
    .replace(/[ـً-ْ]/g, "")
    .replace(/[\s\u200c-]/g, "");
export function modelSearch(q: string) {
  const tokens = q.trim().split(/\s+/).map(norm).filter(Boolean);
  return (
    c: Pick<Car, "brand" | "en" | "name" | "body" | "year"> &
      Partial<Pick<Car, "info">>,
  ) => {
    if (!tokens.length) return true;
    const search = norm(
      [c.brand, c.en, c.name, c.body, c.year, c.info].join(" "),
    );
    return tokens.every((word) => search.includes(word));
  };
}
