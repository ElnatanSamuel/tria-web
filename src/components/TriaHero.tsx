"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";

const EASE_REVEAL = [0.18, 0.85, 0.26, 1] as const;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

type Star = { x: number; y: number; r: number; a: number; sp: number; ph: number };

function Starfield({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let stars: Star[] = [];

    const seed = (w: number, h: number) => {
      const count = Math.min(115, Math.max(48, Math.round((w * h) / 14000)));
      stars = Array.from({ length: count }, (_, i) => {
        const s = (n: number) => Math.abs(Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1;
        return {
          x: s(1) * w,
          y: s(2) * h * 0.62,
          r: 0.55 + s(3) * 1.15,
          a: 0.18 + s(4) * 0.54,
          sp: 0.4 + s(5) * 1.1,
          ph: s(6) * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed(w, h);
    };

    const draw = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        const twinkle = reduced ? 1 : 0.68 + 0.32 * Math.sin(t * 0.001 * st.sp + st.ph);
        ctx.fillStyle = `rgba(243, 245, 244, ${(st.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    draw(0);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}

/**
 * "ridge": top-down column scan so mountain interiors stay 100% solid opaque.
 * "foliage": edge flood-fill so sky gaps between pine branches clear cleanly.
 */
function CutoutSkyImage({
  src,
  mode = "ridge",
  className = "",
  skyThresh = 12,
}: {
  src: string;
  mode?: "ridge" | "foliage";
  className?: string;
  skyThresh?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = src;

    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const d = imageData.data;

      if (mode === "ridge") {
        for (let x = 0; x < w; x++) {
          for (let y = 0; y < h; y++) {
            const p = (y * w + x) * 4;
            const lum = Math.max(d[p], d[p + 1], d[p + 2]);
            if (lum > skyThresh) {
              if (lum < 26) {
                d[p + 3] = Math.round(((lum - skyThresh) / (26 - skyThresh)) * 255);
              }
              break;
            }
            d[p + 3] = 0;
          }
        }
      } else {
        const seen = new Uint8Array(w * h);
        const stack = new Int32Array(w * h);
        let top = 0;
        const seed = (pos: number) => {
          if (seen[pos]) return;
          const idx = pos * 4;
          if (Math.max(d[idx], d[idx + 1], d[idx + 2]) <= skyThresh) {
            seen[pos] = 1;
            stack[top++] = pos;
          }
        };
        for (let x = 0; x < w; x++) seed(x);
        for (let y = 0; y < h; y++) {
          seed(y * w);
          seed(y * w + (w - 1));
        }
        while (top > 0) {
          const pos = stack[--top];
          const px = pos % w;
          const py = (pos - px) / w;
          d[pos * 4 + 3] = 0;
          if (px > 0) seed(pos - 1);
          if (px + 1 < w) seed(pos + 1);
          if (py > 0) seed(pos - w);
          if (py + 1 < h) seed(pos + w);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setReady(true);
    };

    return () => {
      cancelled = true;
    };
  }, [src, mode, skyThresh]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${className} transition-all duration-700 ease-out ${
        ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    />
  );
}

export function TriaHero() {
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });
  const scroll = useSpring(scrollYProgress, { stiffness: 65, damping: 26, mass: 0.65 });

  // Clean scroll-only parallax across 5 distinct depth planes (zero mouse shake)
  const starsY = useTransform(scroll, [0, 1], [0, -14]);
  const starsOpacity = useTransform(scroll, [0, 0.72], [0.95, 0.12]);

  const farScrollY = useTransform(scroll, [0, 1], [0, -34]);
  const midScrollY = useTransform(scroll, [0, 1], [14, -140]);
  const fgScrollY = useTransform(scroll, [0, 1], [38, -280]);

  // Rising smoke & fade transition into next section
  const smokeFarX = useTransform(scroll, [0, 1], ["-4%", "6%"]);
  const smokeFarY = useTransform(scroll, [0, 1], ["46%", "-22%"]);
  const smokeNearX = useTransform(scroll, [0, 1], ["5%", "-5%"]);
  const smokeNearY = useTransform(scroll, [0, 1], ["68%", "-30%"]);
  const smokeOpacity = useTransform(scroll, [0.05, 0.45, 0.95], [0.16, 0.85, 1]);
  const sectionFade = useTransform(scroll, [0.55, 1], [0, 0.92]);

  // Foreground copy lifts & fades faster
  const copyY = useTransform(scroll, [0, 0.48], [0, -125]);
  const copyOpacity = useTransform(scroll, [0, 0.4], [1, 0]);

  return (
    <div ref={stageRef} className="relative h-[190svh] bg-[#050606]">
      <section className="sticky top-0 flex h-[100svh] w-full flex-col items-center overflow-hidden bg-black isolate">
        {/* Depth 0: Night starfield */}
        <motion.div
          aria-hidden="true"
          style={{ y: starsY, opacity: starsOpacity }}
          className="pointer-events-none absolute inset-0 z-[0]"
        >
          <Starfield className="h-full w-full" />
        </motion.div>

        {/* Depth 1: Original /layer-far.jpg taller & animated entrance */}
        <motion.div
          aria-hidden="true"
          style={{ y: farScrollY }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_SOFT, delay: 0.05 }}
          className="pointer-events-none absolute inset-x-[-2%] bottom-[12%] top-[-12%] z-[1] will-change-transform"
        >
          <img
            src="/layer-far.jpg"
            alt=""
            style={{ transform: "scale(0.92)", transformOrigin: "bottom center" }}
            className="block h-full w-full select-none object-cover object-bottom brightness-[0.9] contrast-[1.06]"
          />
        </motion.div>

        {/* Depth 2: Solid edge-cutout valley & winding road */}
        <motion.div
          aria-hidden="true"
          style={{ y: midScrollY }}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: EASE_SOFT, delay: 0.14 }}
          className="pointer-events-none absolute inset-x-[-2%] bottom-[-2%] top-[2%] z-[2] will-change-transform"
        >
          <CutoutSkyImage
            src="/layer-mid.jpg"
            mode="ridge"
            skyThresh={12}
            className="block h-full w-full select-none object-cover object-bottom"
          />
        </motion.div>

        {/* Depth 3: Solid edge-cutout foreground pines & rocks */}
        <motion.div
          aria-hidden="true"
          style={{ y: fgScrollY }}
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: EASE_SOFT, delay: 0.22 }}
          className="pointer-events-none absolute inset-x-[-2%] bottom-[-4%] top-[4%] z-[3] will-change-transform"
        >
          <CutoutSkyImage
            src="/layer-fg.jpg"
            mode="foliage"
            skyThresh={14}
            className="block h-full w-full select-none object-cover object-bottom"
          />
        </motion.div>

        {/* Depth 5: Dual rising smoke / mist curtains */}
        <motion.div
          aria-hidden="true"
          style={{ x: smokeFarX, y: smokeFarY, opacity: smokeOpacity }}
          className="pointer-events-none absolute inset-x-[-16%] bottom-[-10%] z-[5] h-[76%] will-change-transform"
        >
          <motion.div
            animate={{ x: ["-1.5%", "1.5%", "-1.5%"] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full bg-[radial-gradient(ellipse_55%_48%_at_25%_65%,rgba(195,212,206,0.22),transparent_70%),radial-gradient(ellipse_60%_52%_at_75%_60%,rgba(133,230,166,0.10),transparent_72%)] blur-3xl"
          />
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ x: smokeNearX, y: smokeNearY, opacity: smokeOpacity }}
          className="pointer-events-none absolute inset-x-[-12%] bottom-[-16%] z-[5] h-[82%] bg-[radial-gradient(ellipse_70%_55%_at_50%_72%,rgba(215,222,220,0.16),transparent_68%),linear-gradient(to_top,#050606_22%,rgba(5,6,6,0.88)_52%,rgba(5,6,6,0.2)_82%,transparent_100%)] blur-xl will-change-transform"
        />

        {/* Scroll-driven fade veil into next section */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: sectionFade }}
          className="pointer-events-none absolute inset-0 z-[6] bg-[#050606]"
        />

        {/* Pure black upper band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[7] bg-[linear-gradient(to_bottom,#000_0%,rgba(0,0,0,0.82)_22%,rgba(0,0,0,0.16)_46%,transparent_70%,rgba(5,6,6,0.92)_100%)]"
        />

        {/* Foreground hero copy */}
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pt-28 text-center will-change-transform sm:pt-32 md:pt-36"
        >
          <h1 className="font-display text-[clamp(2.1rem,4.5vw,3.65rem)] font-medium leading-[1.06] tracking-[-0.032em] text-white">
            <span className="block overflow-hidden pb-1.5 -mb-1.5">
              <motion.span
                className="block sm:whitespace-nowrap"
                initial={{ y: "112%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.92, ease: EASE_REVEAL, delay: 0.12 }}
              >
                Command every coding agent.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1.5 -mb-1.5">
              <motion.span
                className="block text-white/88 sm:whitespace-nowrap"
                initial={{ y: "112%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.92, ease: EASE_REVEAL, delay: 0.24 }}
              >
                Built to keep you moving.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, ease: EASE_SOFT, delay: 0.5 }}
            className="mx-auto mt-5 max-w-[46ch] text-balance text-[15px] leading-[1.55] text-white/58 sm:text-[16px]"
          >
            Use Claude, Codex, Gemini, Antigravity, or local models side by side.
            Switch anytime, check your work, and keep everything local.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE_SOFT, delay: 0.66 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/docs#install"
                className="inline-flex h-10 items-center justify-center border border-white/35 bg-white/[0.04] px-6 text-[13.5px] font-medium text-white backdrop-blur-md transition hover:border-white/70 hover:bg-white/10"
              >
                Get started
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/docs"
                className="group inline-flex h-10 items-center justify-center gap-2 bg-white px-6 text-[13.5px] font-semibold text-black transition hover:bg-[#e9e9ea]"
              >
                <span>Read docs</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
