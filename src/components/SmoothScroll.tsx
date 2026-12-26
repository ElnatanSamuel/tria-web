"use client";

import { useEffect } from "react";

/**
 * Lightweight inertial wheel damper so fast trackpad/mouse wheel flicks
 * glide smoothly through parallax stages instead of jumping past them.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let active = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = () => {
      current += (target - current) * 0.085;
      if (Math.abs(target - current) < 0.4) {
        current = target;
        window.scrollTo(0, current);
        active = false;
        raf = 0;
        return;
      }
      window.scrollTo(0, current);
      raf = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      // Clamp per-event impulse so aggressive wheel/trackpad flicks stay controlled
      const clamped = Math.max(-85, Math.min(85, e.deltaY));
      if (!active) {
        current = window.scrollY;
        target = window.scrollY;
      }
      target = Math.max(0, Math.min(maxScroll(), target + clamped * 0.85));
      if (!active) {
        active = true;
        raf = requestAnimationFrame(step);
      }
    };

    const onScroll = () => {
      if (!active) {
        current = window.scrollY;
        target = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
