"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

type Segment = { text: string; highlight?: boolean; range?: [number, number] };

const SEGMENTS: Segment[] = [
  { text: "You don't need " },
  { text: "another AI window", highlight: true, range: [0.05, 0.35] },
  { text: " to babysit. You need " },
  { text: "one workspace that connects", highlight: true, range: [0.32, 0.65] },
  { text: " your agents, your checks, and your work " },
  { text: "in one place.", highlight: true, range: [0.62, 0.95] },
];

function HighlightPhrase({
  segment,
  progress,
}: {
  segment: Segment;
  progress: MotionValue<number>;
}) {
  const [start, end] = segment.range ?? [0, 1];
  const color = useTransform(
    progress,
    [start, end],
    ["rgba(255,255,255,0.22)", "rgba(255,255,255,1)"]
  );

  if (!segment.highlight) {
    return <span className="text-white/26">{segment.text}</span>;
  }

  return <motion.span style={{ color }}>{segment.text}</motion.span>;
}

const SHOTS = {
  desktop: {
    src: "/shot-desktop.png",
    alt: "Tria Desktop app screenshot",
    caption: "Tria Desktop · native Tauri shell",
  },
  terminal: {
    src: "/shot-cli.png",
    alt: "Tria Terminal CLI screenshot",
    caption: "Tria CLI · terminal workspace",
  },
} as const;

export function EditorialGridSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [surface, setSurface] = useState<"desktop" | "terminal">("desktop");
  const [missing, setMissing] = useState<Record<string, boolean>>({});

  // Smooth scroll progress dedicated to the highlighted statement
  const { scrollYProgress: textScroll } = useScroll({
    target: textRef,
    offset: ["start 0.85", "center 0.35"],
  });
  const smoothText = useSpring(textScroll, { stiffness: 60, damping: 24, mass: 0.5 });

  // Scroll-linked 3D unfold & parallax for the real screenshot frame
  const { scrollYProgress: frameScroll } = useScroll({
    target: frameRef,
    offset: ["start 0.92", "center 0.45"],
  });
  const smoothFrame = useSpring(frameScroll, { stiffness: 70, damping: 26, mass: 0.55 });

  const frameY = useTransform(smoothFrame, [0, 1], [72, 0]);
  const frameScale = useTransform(smoothFrame, [0, 1], [0.95, 1]);
  const frameRotateX = useTransform(smoothFrame, [0, 1], [7, 0]);
  const forestY = useTransform(smoothFrame, [0, 1], [35, -35]);

  const active = SHOTS[surface];

  return (
    <section
      ref={sectionRef}
      className="relative z-20 -mt-[30svh] overflow-hidden bg-gradient-to-b from-transparent via-[#050606]/94 via-22% to-[#050606] pt-[28svh] pb-32 sm:pb-44"
    >
      {/* Subtle engraved pine & forest ambient layer */}
      <motion.div
        aria-hidden="true"
        style={{ y: forestY }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] opacity-[0.16] will-change-transform"
      >
        <img
          src="/layer-fg.jpg"
          alt=""
          className="h-full w-full select-none object-cover object-bottom mix-blend-lighten"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050606] via-transparent to-[#050606]" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        {/* Smooth scroll-highlighted statement */}
        <p
          ref={textRef}
          className="font-display max-w-4xl text-[clamp(1.75rem,3.6vw,2.85rem)] font-medium leading-[1.2] tracking-[-0.03em]"
        >
          {SEGMENTS.map((seg, idx) => (
            <HighlightPhrase key={idx} segment={seg} progress={smoothText} />
          ))}
        </p>

        {/* Real Desktop App & Terminal CLI screenshots */}
        <div ref={frameRef} className="mt-16" style={{ perspective: 1200 }}>
          <div className="mb-5 flex items-center justify-between">
            <div className="inline-flex border border-white/[0.12] bg-[#080a0b] p-1">
              {(
                [
                  { id: "desktop", label: "Desktop App" },
                  { id: "terminal", label: "Terminal CLI" },
                ] as const
              ).map((tab) => {
                const isSelected = surface === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSurface(tab.id)}
                    className={`relative px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
                      isSelected ? "text-black" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="surface-pill"
                        transition={{ duration: 0.28, ease: EASE }}
                        className="absolute inset-0 bg-white"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden font-mono text-[11px] text-white/40 sm:inline">
              {active.caption}
            </span>
          </div>

          <motion.div
            style={{ y: frameY, scale: frameScale, rotateX: frameRotateX }}
            className="overflow-hidden border border-white/[0.12] bg-[#080a0b] shadow-[0_40px_100px_rgba(0,0,0,0.75)] will-change-transform"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={surface}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE }}
              >
                {missing[surface] ? (
                  <div className="flex aspect-[16/10] flex-col items-center justify-center bg-[#07090a] p-8 text-center font-mono text-xs text-white/40">
                    <p className="text-white/65">{active.caption}</p>
                    <p className="mt-2">Drop screenshot at public{active.src}</p>
                  </div>
                ) : (
                  <img
                    src={active.src}
                    alt={active.alt}
                    onError={() => setMissing((m) => ({ ...m, [surface]: true }))}
                    className="block aspect-[16/10] w-full select-none object-cover object-top"
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
