import type { MetadataRoute } from "next";
import { buying } from "../lib/buying";
import { cars } from "../lib/db";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const url = process.env.SITE_URL;
  if (!url) return [];
  return [
    "/",
    "/cars",
    "/about",
    "/services",
    "/contact",
    "/guide",
    "/deliveries",
    ...buying.map((a) => "/buying/" + a.slug),
    ...cars().map((c) => "/cars/" + c.id),
  ].map((path) => ({ url: new URL(path, url).href }));
}
