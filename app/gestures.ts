"use client";
import { useRef, type TouchEvent } from "react";

// Leave vertical page scrolling and two-finger browser zoom alone.
export function useSwipe(change: (direction: 1 | -1) => void) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0];
      origin.current =
        e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchCancel() {
      origin.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      const from = origin.current;
      origin.current = null;
      if (!from || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy))
        change(dx > 0 ? 1 : -1);
    },
  };
}
