"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Heart, Scale, X, ArrowLeft, Check, Share2 } from "lucide-react";
import { fa, type Car } from "../lib/data";

type ShortCar = Pick<Car, "id" | "name" | "photo">;
type Choices = {
  saved: string[];
  chosen: string[];
  save: (id: string) => void;
  compare: (ids: string[]) => void;
  ready: boolean;
};
const Context = createContext<Choices | null>(null);
export function useChoices() {
  const value = useContext(Context);
  if (!value) throw Error("Missing selection provider");
  return value;
}
export function comparePath(ids: string[]) {
  return "/compare?models=" + ids.join(",");
}
export function Selection({
  available,
  children,
}: {
  available: ShortCar[];
  children: ReactNode;
}) {
  const path = usePathname();
  const [saved, setSaved] = useState<string[]>([]),
    [chosen, setChosen] = useState<string[]>([]);
  const [ready, setReady] = useState(false),
    [temporary, setTemporary] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        for (const [key, set] of [
          ["saved", setSaved],
          ["chosen", setChosen],
        ] as const) {
          const data = JSON.parse(
            localStorage.getItem("hazrati:" + key) || "[]",
          );
          if (Array.isArray(data))
            set(
              Array.from(new Set<string>(data))
                .filter((id) => available.some((c) => c.id === id))
                .slice(0, key === "chosen" ? 3 : undefined),
            );
        }
      } catch {
        setTemporary(true);
      }
      setReady(true);
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [available]);
  function store(key: string, next: string[]) {
    try {
      localStorage.setItem("hazrati:" + key, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  function save(id: string) {
    const next = saved.includes(id)
      ? saved.filter((v) => v !== id)
      : [...saved, id];
    setSaved(next);
    store("saved", next);
  }
  function compare(ids: string[]) {
    if (ids.length > 3) return;
    setChosen(ids);
    store("chosen", ids);
  }
  const show =
    chosen.length > 0 &&
    (path === "/" || path === "/saved" || path.startsWith("/cars"));
  return (
    <Context.Provider value={{ saved, chosen, save, compare, ready }}>
      {children}
      {show && (
        <div className="tray-space">
          <aside className="tray" aria-label="خودروهای انتخاب‌شده">
            <div className="trayCars">
              {chosen.map((id) => {
                const car = available.find((c) => c.id === id);
                return (
                  car && (
                    <button
                      key={id}
                      onClick={() => compare(chosen.filter((k) => k !== id))}
                      aria-label={"حذف " + car.name + " از مقایسه"}
                    >
                      <img src={car.photo} alt="" />
                      <X size={14} />
                    </button>
                  )
                );
              })}
            </div>
            <span aria-live="polite">
              {chosen.length === 1
                ? "یک مدل دیگر انتخاب کنید"
                : fa(chosen.length) + " خودرو برای مقایسه"}
            </span>
            <Link className="btn primary" href={comparePath(chosen)}>
              {chosen.length === 1 ? "انتخاب مدل دوم" : "مقایسه"}{" "}
              <ArrowLeft size={17} />
            </Link>
            <button
              className="emptyTray"
              aria-label="پاک کردن مقایسه"
              onClick={() => compare([])}
            >
              <X size={20} />
            </button>
          </aside>
        </div>
      )}
      {temporary && (saved.length > 0 || chosen.length > 0) && (
        <p role="status">
          ذخیره‌سازی مرورگر غیرفعال است. انتخاب‌ها موقتی هستند.
        </p>
      )}
    </Context.Provider>
  );
}
export function SavedLink() {
  const { saved } = useChoices();
  return (
    <Link
      href="/saved"
      className="savedLink"
      aria-label={"علاقه‌مندی‌ها، " + fa(saved.length) + " خودرو"}
    >
      <Heart size={21} />
      {saved.length > 0 && <b>{fa(saved.length)}</b>}
    </Link>
  );
}
export function Favorite({ car }: { car: Car }) {
  const { saved, save, ready } = useChoices();
  const active = saved.includes(car.id);
  return (
    <button
      className="favorite"
      disabled={!ready}
      aria-pressed={active}
      aria-label={
        (active ? "حذف از علاقه‌مندی‌ها، " : "افزودن به علاقه‌مندی‌ها، ") +
        car.name
      }
      onClick={() => save(car.id)}
    >
      <Heart size={19} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Choose({ car }: { car: Car }) {
  const { chosen, compare, ready } = useChoices();
  const active = chosen.includes(car.id);
  if (!active && chosen.length >= 3)
    return (
      <Link className="choose" href={comparePath(chosen)}>
        تغییر انتخاب‌ها
      </Link>
    );
  return (
    <button
      className="choose"
      disabled={!ready}
      aria-label={"مقایسه " + car.name}
      aria-pressed={active}
      onClick={() =>
        compare(
          active ? chosen.filter((v) => v !== car.id) : [...chosen, car.id],
        )
      }
    >
      {active ? <Check size={17} /> : <Scale size={17} />}
      {active ? "در مقایسه" : "مقایسه"}
    </button>
  );
}
export function Share({
  label = "اشتراک‌گذاری",
  path,
}: {
  label?: string;
  path?: string;
}) {
  const [state, set] = useState("");
  return (
    <>
      <button
        className="choose"
        onClick={async () => {
          const url = path
            ? new URL(path, location.origin).href
            : location.href;
          try {
            if (navigator.share) {
              await navigator.share({ title: document.title, url });
              return;
            }
            await navigator.clipboard.writeText(url);
            set("لینک کپی شد");
          } catch (e) {
            if (e instanceof Error && e.name === "AbortError") return;
            set(url);
          }
          setTimeout(() => set(""), 4500);
        }}
      >
        <Share2 size={17} />
        {label}
      </button>
      {state && (
        <span className="shareResult" role="status">
          {state}
        </span>
      )}
    </>
  );
}
