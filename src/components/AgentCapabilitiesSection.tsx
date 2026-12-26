"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, Copy, Layers, Lock, Plus, Terminal } from "lucide-react";
import { Logo } from "./Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  phase: number;
  alpha: number;
  kind: "leaf" | "mote";
};

function FooterBreezeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let items: Particle[] = [];

    const seed = (w: number, h: number) => {
      // Balanced count (14 leaves + 8 soft motes)
      const count = 22;
      items = Array.from({ length: count }, (_, i) => {
        const s = (n: number) => Math.abs(Math.sin(i * 97.3 + n * 211.9) * 43758.5453) % 1;
        const isLeaf = i < 14;
        return {
          x: s(1) * w,
          y: h * (0.48 + s(2) * 0.48),
          vx: isLeaf ? 0.16 + s(3) * 0.24 : (s(3) - 0.5) * 0.12,
          vy: isLeaf ? 0.05 + s(4) * 0.1 : -(0.04 + s(4) * 0.1),
          size: isLeaf ? 1.8 + s(5) * 1.4 : 1.0 + s(5) * 1.1,
          rot: s(6) * Math.PI * 2,
          vrot: (s(7) - 0.5) * 0.015,
          phase: s(8) * Math.PI * 2,
          alpha: isLeaf ? 0.22 + s(9) * 0.24 : 0.2 + s(9) * 0.35,
          kind: isLeaf ? "leaf" : "mote",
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

    const tick = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      for (const it of items) {
        it.x += it.vx + Math.sin(t * 0.0009 + it.phase) * 0.16;
        it.y += it.vy + Math.cos(t * 0.001 + it.phase) * 0.06;
        it.rot += it.vrot;

        if (it.x > w + 10) it.x = -10;
        if (it.x < -10) it.x = w + 10;
        if (it.y > h + 8) it.y = h * 0.48;
        if (it.y < h * 0.4) it.y = h - 6;

        if (it.kind === "leaf") {
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.rot);
          ctx.fillStyle = `rgba(142, 184, 152, ${it.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, it.size * 1.35, it.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const pulse = 0.55 + 0.45 * Math.sin(t * 0.0018 + it.phase);
          ctx.fillStyle = `rgba(240, 199, 158, ${(it.alpha * pulse).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(it.x, it.y, it.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}

function ShotFrame({
  src,
  alt,
  fallback,
}: {
  src: string;
  alt: string;
  fallback: React.ReactNode;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (failed) return <>{fallback}</>;

  return (
    <div className="relative overflow-hidden border-b border-white/[0.08] bg-[#050607]">
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="block aspect-[16/10] w-full select-none object-cover object-top transition duration-500 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function AgentCapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.9", "center 0.45"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 75, damping: 26 });
  const gridY = useTransform(smooth, [0, 1], [48, 0]);
  const valleyY = useTransform(smooth, [0, 1], [-28, 36]);

  async function copyCmd() {
    try {
      await navigator.clipboard.writeText("node install.mjs");
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <>
      <section
        ref={sectionRef}
        className="relative z-20 overflow-hidden border-t border-white/[0.08] bg-[#050606] py-28 sm:py-36"
      >
        {/* Engraved valley & mountain backdrop anchored to bottom of Bento section */}
        <motion.div
          aria-hidden="true"
          style={{ y: valleyY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] opacity-[0.2] will-change-transform"
        >
          <img
            src="/layer-mid.jpg"
            alt=""
            className="h-full w-full select-none object-cover object-bottom mix-blend-lighten"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050606] via-transparent to-[#050606]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-5xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.032em] text-white">
              From prompt to working code
              <br />
              without losing context
            </h2>
            <p className="mt-4 text-[15px] text-white/55 sm:text-[16px]">
              Move across models, preview live changes, and verify every edit in one place.
            </p>
          </div>

          {/* Asymmetric 6-column Bento Grid with real app screenshots */}
          <motion.div
            style={{ y: gridY }}
            className="mt-16 grid grid-cols-1 gap-4 will-change-transform md:grid-cols-6"
          >
            {/* 1. Wide (4 cols): Real Desktop Workspace Screenshot */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="group flex flex-col justify-between overflow-hidden border border-white/[0.1] bg-[#080a0b] transition-colors hover:border-[var(--accent)]/40 md:col-span-4"
            >
              <ShotFrame
                src="/shot-desktop.png"
                alt="Tria Desktop workspace"
                fallback={
                  <div className="relative flex h-60 items-center justify-center border-b border-white/[0.08] bg-[#060809] px-6">
                    <Plus className="absolute top-5 left-6 h-3.5 w-3.5 text-white/15" />
                    <div className="flex w-full max-w-sm items-center justify-between rounded-full border border-[var(--accent)]/50 bg-[#0b0e0d] px-4 py-2.5">
                      <span className="text-xs text-white/65">
                        Ask Tria to build, fix, or verify…
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                    </div>
                  </div>
                }
              />
              <div className="p-6">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  Native Desktop workspace
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                  Drag-resizable diffs, inline Markdown &amp; plot previews, and
                  real-time verification inside a 559 KB Tauri shell.
                </p>
              </div>
            </motion.div>

            {/* 2. Tall (2 cols): First-run Provider Setup Screenshot */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
              className="group flex flex-col justify-between overflow-hidden border border-white/[0.1] bg-[#080a0b] transition-colors hover:border-[var(--accent)]/40 md:col-span-2"
            >
              <ShotFrame
                src="/shot-setup-2.png"
                alt="Tria provider and model setup"
                fallback={
                  <div className="flex h-60 items-center justify-center border-b border-white/[0.08] bg-[#060809] p-6">
                    <div className="space-y-2 text-center">
                      <Layers className="mx-auto h-6 w-6 text-[var(--accent)]" />
                      <div className="font-mono text-[11px] text-white/60">
                        Claude · Codex · Antigravity
                      </div>
                    </div>
                  </div>
                }
              />
              <div className="p-6">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  Pick your harness
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                  Configure CLIs, models, and effort presets once — switch anytime.
                </p>
              </div>
            </motion.div>

            {/* 3. Half (3 cols): Theme & Role Customization Screenshot */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="group flex flex-col justify-between overflow-hidden border border-white/[0.1] bg-[#080a0b] transition-colors hover:border-[var(--accent)]/40 md:col-span-3"
            >
              <ShotFrame
                src="/shot-setup-1.png"
                alt="Tria theme, accent, and role presets"
                fallback={
                  <div className="flex h-56 items-center justify-center border-b border-white/[0.08] bg-[#060809] p-6">
                    <Logo width={36} />
                  </div>
                }
              />
              <div className="p-6">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  Tailored to how you work
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                  Live theme &amp; accent presets paired with real role defaults from
                  day one.
                </p>
              </div>
            </motion.div>

            {/* 4. Half (3 cols): Real Terminal CLI Screenshot */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EASE }}
              className="group flex flex-col justify-between overflow-hidden border border-white/[0.1] bg-[#080a0b] transition-colors hover:border-[var(--accent)]/40 md:col-span-3"
            >
              <ShotFrame
                src="/shot-cli.png"
                alt="Tria Terminal CLI"
                fallback={
                  <div className="flex h-56 flex-col justify-center border-b border-white/[0.08] bg-[#060809] p-6 font-mono text-xs text-white/70">
                    <div className="flex items-center gap-2 text-[var(--accent)]">
                      <Terminal className="h-3.5 w-3.5" />
                      <span>tria</span>
                    </div>
                    <div className="mt-3 text-white/50">
                      &gt; /verify · 133 passed (1.42s)
                    </div>
                    <div className="mt-1 text-white/40">
                      &gt; /parallel · 3 worktrees ready
                    </div>
                  </div>
                }
              />
              <div className="p-6">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  Fast Terminal CLI
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                  Run the exact same providers, `/verify`, `/parallel`, and Keychain
                  auth right inside your terminal.
                </p>
              </div>
            </motion.div>

            {/* 5. Compact (2 cols): Zero-Rescan Handoffs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
              className="group flex flex-col justify-between border border-white/[0.1] bg-[#080a0b] p-6 transition-colors hover:border-[var(--accent)]/40 md:col-span-2"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--accent)]">
                <span>Compact handoff</span>
                <span>−90.0%</span>
              </div>
              <div className="mt-8">
                <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  Keep moving on limits
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                  Send only touched files and key decisions (1,600 B) when switching
                  providers mid-task.
                </p>
              </div>
            </motion.div>

            {/* 6. Wide (4 cols): Local-First Privacy & Setup */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE }}
              className="group grid overflow-hidden border border-white/[0.1] bg-[#080a0b] transition-colors hover:border-[var(--accent)]/40 sm:grid-cols-12 md:col-span-4"
            >
              <div className="flex flex-col justify-between p-6 sm:col-span-6">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)]">
                  <Lock className="h-3.5 w-3.5" />
                  Local-first
                </span>
                <div className="mt-8">
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                    Keys stay on your machine
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/52">
                    OS Keychain storage, secret leak detection before commit, and
                    one-click local-only mode.
                  </p>
                </div>
              </div>
              <div className="border-t border-white/[0.08] bg-[#050607] sm:col-span-6 sm:border-t-0 sm:border-l">
                <ShotFrame
                  src="/shot-setup-3.png"
                  alt="Tria privacy and onboarding step"
                  fallback={
                    <div className="flex h-full min-h-[180px] items-center justify-center p-6 font-mono text-[11px] text-[var(--accent)]">
                      OS Keychain · Local-only ON
                    </div>
                  }
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Unified closing CTA + Nudge-style footer */}
      <footer className="relative z-20 overflow-hidden border-t border-white/[0.08] bg-[#050606] pt-24">
        <div className="relative z-10 mx-auto max-w-6xl px-6">
          {/* Closing CTA */}
          <div className="mx-auto max-w-2xl text-center">
            <Logo width={34} className="mx-auto mb-5" />
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-white sm:text-4xl">
              Start with one repo.
            </h2>
            <p className="mt-3 text-[15px] text-white/55">
              Node.js 22+ and Git. Uses the CLIs and API keys you already have.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={copyCmd}
                aria-label="Copy install command"
                className="inline-flex h-10 items-center gap-2.5 border border-white/25 bg-white/[0.04] px-5 font-mono text-[13px] text-white transition hover:border-white/55 hover:bg-white/10"
              >
                <span className="text-[var(--accent)]">$</span>
                <span>node install.mjs</span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-white/55" />
                )}
              </button>

              <Link
                href="/docs"
                className="group inline-flex h-10 items-center gap-2 bg-white px-5 text-[13.5px] font-semibold text-black transition hover:bg-[#e9e9ea]"
              >
                <span>Read docs</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Giant wordmark + links */}
          <div className="mt-16 text-center select-none">
            <span className="font-display block text-[clamp(5.5rem,22vw,16.5rem)] font-semibold leading-[0.82] tracking-[-0.055em] text-white">
              tria
            </span>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-[12px] text-white/45 sm:flex-row sm:items-center">
            <span>Tria · Local-first coding workspace</span>
            <nav aria-label="Footer navigation" className="flex items-center gap-6">
              <Link href="/docs" className="transition hover:text-white">
                Docs
              </Link>
              <Link href="/docs#providers" className="transition hover:text-white">
                Providers
              </Link>
              <Link href="/docs#security" className="transition hover:text-white">
                Security
              </Link>
            </nav>
          </div>
        </div>

        {/* Gentle painterly mountain/forest horizon (subtle breeze & mist, no leaves) */}
        <div className="relative z-0 -mt-[32%] w-full overflow-hidden sm:-mt-[36%]">
          <motion.img
            src="/footer-horizon.jpg"
            alt=""
            onError={(e) => {
              e.currentTarget.src = "/footer-mountain.jpg";
            }}
            animate={{
              scale: [1.01, 1.018, 1.01],
              rotate: [-0.12, 0.12, -0.12],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "bottom center" }}
            className="block h-auto w-full select-none object-contain object-bottom will-change-transform"
          />

          {/* Soft valley mist drift */}
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-3%", "3%", "-3%"], opacity: [0.28, 0.52, 0.28] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-[-10%] bottom-[10%] z-[1] h-[34%] bg-[radial-gradient(ellipse_55%_45%_at_30%_60%,rgba(165,198,178,0.14),transparent_70%),radial-gradient(ellipse_55%_45%_at_72%_55%,rgba(133,230,166,0.09),transparent_72%)] blur-2xl"
          />

          {/* Sparse gentle leaves & warm firefly motes */}
          <FooterBreezeCanvas />
        </div>
      </footer>
    </>
  );
}
