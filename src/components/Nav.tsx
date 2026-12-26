"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Logo } from "./Logo";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div
        className={`mx-auto flex max-w-5xl items-center justify-between px-5 transition-all duration-300 ${
          scrolled
            ? "border border-white/15 bg-[#0a0b0c]/80 py-2.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
            : "bg-transparent py-1"
        }`}
      >
        <Link
          href="/"
          className="font-display flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-white"
        >
          <Logo width={26} />
          <span>Tria</span>
        </Link>

        <nav className="hidden items-center gap-7 text-[13px] font-medium tracking-[-0.01em] text-white/70 md:flex">
          <Link href="/docs" className="transition hover:text-white">
            Documentation
          </Link>
          <Link href="/docs#providers" className="transition hover:text-white">
            Providers
          </Link>
          <Link href="/docs#workflows" className="transition hover:text-white">
            Workflows
          </Link>
          <Link href="/docs#security" className="transition hover:text-white">
            Security
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href="/docs"
              className="inline-flex h-8 items-center justify-center border border-white/30 bg-white/[0.03] px-3.5 text-[12.5px] font-medium tracking-[-0.01em] text-white transition hover:border-white/60 hover:bg-white/10"
            >
              Docs
            </Link>
          </motion.div>
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href="/docs#install"
              className="inline-flex h-8 items-center justify-center bg-white px-3.5 text-[12.5px] font-semibold tracking-[-0.01em] text-black transition hover:bg-[#e8e8ea]"
            >
              Install
            </Link>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
