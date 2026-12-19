"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export function Metrics() {
  const path = usePathname();
  useEffect(() => {
    if (path === "/admin") return;
    const send = (event: string) =>
      navigator.sendBeacon?.("/api/events", event);
    if (path === "/") send("خانه");
    else if (path === "/guide") send("راهنمای انتخاب");
    else if (path === "/compare") send("مقایسه خودروها");
    else if (path === "/saved") send("علاقه‌مندی‌ها");
    else if (path === "/cars") send("فهرست خودروها");
    else if (path.startsWith("/cars/")) send("خودرو " + path.slice(6));
    else if (path === "/inquiry") send("مشاهده فرم");
    function click(e: MouseEvent) {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (
        path === "/guide" &&
        a?.pathname === "/inquiry" &&
        a.search.includes("plate=")
      )
        send("مشاوره از راهنما");
      if (a?.protocol === "tel:") send("تماس تلفنی");
    }
    document.addEventListener("click", click);
    try {
      const campaign = new URLSearchParams(location.search)
        .get("utm_source")
        ?.slice(0, 40);
      if (campaign) sessionStorage.setItem("campaign", campaign);
      if (path !== "/inquiry" || campaign)
        sessionStorage.setItem(
          "hazrati_source",
          path + " " + (sessionStorage.getItem("campaign") || ""),
        );
    } catch {}
    return () => document.removeEventListener("click", click);
  }, [path]);
  return null;
}
