"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  GitBranch,
  Lock,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const PROVIDERS = [
  { name: "Claude Code", kind: "CLI" },
  { name: "Codex", kind: "CLI" },
  { name: "Antigravity", kind: "CLI" },
  { name: "Gemini CLI", kind: "CLI" },
  { name: "OpenRouter", kind: "API" },
  { name: "OpenAI API", kind: "API" },
  { name: "Ollama", kind: "Local" },
  { name: "LM Studio", kind: "Local" },
];

export function ProviderBus() {
  const items = [...PROVIDERS, ...PROVIDERS];
  return (
    <section className="relative overflow-hidden border-y border-white/[0.08] bg-[#060808] py-5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#060808] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#060808] to-transparent" />
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
        className="flex w-max items-center gap-4"
      >
        {items.map((p, idx) => (
          <div
            key={`${p.name}-${idx}`}
            className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-1.5 text-[12.5px] text-white/70"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
            <span className="font-medium text-white/90">{p.name}</span>
            <span className="font-mono text-[10px] text-white/40">{p.kind}</span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

const ROUTES = [
  {
    id: "codex-or",
    from: "Codex",
    to: "OpenRouter",
    reason: "Daily quota reached",
    packet: "auth.ts, auth.test.ts · cookie sessions kept",
    stage: "Final review",
  },
  {
    id: "claude-agy",
    from: "Claude Code",
    to: "Antigravity",
    reason: "Rate limit · 429",
    packet: "router.ts, schema.sql · migration verified",
    stage: "Edge-case tests",
  },
  {
    id: "gemini-ollama",
    from: "Gemini CLI",
    to: "Ollama (Local)",
    reason: "Offline / Local-only",
    packet: "worker.mjs · 0 remote calls allowed",
    stage: "Patch & check",
  },
];

export function HandoffNodeCard() {
  const [idx, setIdx] = useState(0);
  const active = ROUTES[idx];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c0d] p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(133,230,166,0.12),transparent_70%)] blur-xl"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
        <span className="font-mono text-[11px] text-white/55">
          LIVE CONTINUATION PACKET
        </span>
        <div className="flex gap-1.5">
          {ROUTES.map((r, i) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`rounded-md px-2 py-1 font-mono text-[10px] transition ${
                i === idx
                  ? "bg-white text-black font-semibold"
                  : "bg-white/[0.05] text-white/55 hover:text-white"
              }`}
            >
              {r.from.split(" ")[0]} → {r.to.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Animated node-to-node packet trace */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="rounded-xl border border-amber-300/25 bg-amber-300/[0.06] px-3 py-2">
          <div className="font-mono text-[10px] text-amber-200/80">{active.reason}</div>
          <div className="mt-0.5 text-xs font-semibold text-white">{active.from}</div>
        </div>

        <div className="relative flex flex-1 items-center">
          <div className="h-px w-full bg-gradient-to-r from-amber-300/40 via-[var(--accent)]/60 to-[var(--accent)]" />
          <motion.div
            key={active.id}
            initial={{ left: "0%", opacity: 0 }}
            animate={{ left: ["0%", "92%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute h-2 w-2 -translate-y-0 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
          />
        </div>

        <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent)]/[0.08] px-3 py-2 text-right">
          <div className="font-mono text-[10px] text-[var(--accent)]">Resumed</div>
          <div className="mt-0.5 text-xs font-semibold text-white">{active.to}</div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="mt-4 space-y-1.5 rounded-xl border border-white/[0.07] bg-black/40 p-3.5 font-mono text-[11px]"
        >
          <div className="text-white/85">[Handoff — skip repo rescan]</div>
          <div className="text-white/50">{active.packet}</div>
          <div className="text-[var(--accent)]">→ Picking up at: {active.stage}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function VerifyTerminalCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c0d] p-5 font-mono text-xs">
      {/* Subtle sweeping scan beam */}
      <motion.div
        aria-hidden="true"
        animate={{ y: ["-100%", "420%"] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[var(--accent)]/[0.05] to-transparent"
      />

      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-white/50">
        <span className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>/verify</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
          exit 0
        </span>
      </div>
      <div className="mt-3.5 space-y-2.5">
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: EASE }}
          className="flex items-center gap-2 text-[var(--accent)]"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>npm test · 133 passed (1.4s)</span>
        </motion.div>
        <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-white/85">
          <span>src/auth.ts</span>
          <span className="text-white/50">+12 −4 · Undo</span>
        </div>
        <div className="flex items-center justify-between rounded-lg px-3 py-2 text-white/60">
          <span>tests/auth.test.ts</span>
          <span className="text-white/40">+18 −0</span>
        </div>
      </div>
    </div>
  );
}

export function LocalShieldCard() {
  const [localOnly, setLocalOnly] = useState(true);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0c0d] p-5 font-mono text-xs">
      <div className="mb-3.5 flex items-center justify-between border-b border-white/[0.08] pb-3">
        <span className="text-white/60">analysis/model.ipynb</span>
        <button
          type="button"
          onClick={() => setLocalOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] transition ${
            localOnly
              ? "border-[var(--accent)]/40 bg-[var(--accent)]/12 text-[var(--accent)]"
              : "border-white/15 bg-white/[0.04] text-white/60"
          }`}
        >
          <Lock className="h-2.5 w-2.5" />
          {localOnly ? "Local-only ON" : "Remote allowed"}
        </button>
      </div>
      <div className="space-y-1.5 text-[11px]">
        <div className="text-white/40">--- cells (outputs stripped)</div>
        <div className="text-white/40">+++ cells (clean diff)</div>
        <div className="text-rose-300/80">- lr = 1e-2</div>
        <div className="text-[var(--accent)]">+ lr = 3e-4  # stabilized loss</div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2 text-[10.5px]">
        <span className="text-white/50">Outbound endpoints</span>
        <span className={localOnly ? "text-[var(--accent)]" : "text-white/70"}>
          {localOnly ? "Blocked · localhost only" : "HTTPS verified"}
        </span>
      </div>
    </div>
  );
}

const CAPABILITIES = [
  {
    icon: ShieldAlert,
    title: "Secret leak check",
    desc: "Flags leaked API keys, private keys, and .env edits locally with masked previews before you commit.",
    tag: "ZERO-TOKEN SCAN",
  },
  {
    icon: Eye,
    title: "Inline /preview",
    desc: "Starts your local server, captures a screenshot right inside chat, and tears down the process tree when done.",
    tag: "LIVE VIEWPORT",
  },
  {
    icon: GitBranch,
    title: "Parallel worktrees",
    desc: "Run independent tasks at the same time in isolated Git worktrees, then review and apply each patch separately.",
    tag: "ISOLATED GIT",
  },
  {
    icon: Zap,
    title: "Multi-hour run guards",
    desc: "Keeps your machine awake, checkpoints each stage atomically, and halts retry loops after two identical failures.",
    tag: "ATOMIC CHECKPOINTS",
  },
];

export function CapabilitiesGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CAPABILITIES.map((c, i) => {
        const Icon = c.icon;
        return (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: i * 0.07, ease: EASE }}
            whileHover={{ y: -2 }}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#090b0c] p-6 transition-colors hover:border-[var(--accent)]/35"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(133,230,166,0.12),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[var(--accent)]">
                <Icon className="h-4 w-4" />
              </div>
              <span className="font-mono text-[10px] tracking-wider text-white/35">
                {c.tag}
              </span>
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">{c.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/55">{c.desc}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

const WORKFLOWS = [
  {
    cmd: "/build",
    desc: "Plan, implement, verify, and review a feature end-to-end.",
    steps: ["Architect plan", "Edit files", "/verify tests", "Final review"],
  },
  {
    cmd: "/fix",
    desc: "Reproduce a bug, patch it cleanly, and prove it with tests.",
    steps: ["Reproduce fail", "Isolate root", "Minimal patch", "Re-run suite"],
  },
  {
    cmd: "/ship",
    desc: "Run checks, security scan, and release readiness review.",
    steps: ["Secret scan", "Full suite", "Bundle check", "Release notes"],
  },
  {
    cmd: "/parallel",
    desc: "Split disjoint tasks across temporary Git worktrees.",
    steps: ["Spawn branches", "Run workers", "Diff review", "Merge clean"],
  },
];

export function WorkflowPipeline() {
  const [activeCmd, setActiveCmd] = useState("/build");
  const current = WORKFLOWS.find((w) => w.cmd === activeCmd) ?? WORKFLOWS[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WORKFLOWS.map((w) => {
          const isSelected = w.cmd === activeCmd;
          return (
            <button
              key={w.cmd}
              type="button"
              onClick={() => setActiveCmd(w.cmd)}
              className={`relative rounded-2xl border p-5 text-left transition ${
                isSelected
                  ? "border-[var(--accent)]/45 bg-[var(--accent)]/[0.05]"
                  : "border-white/10 bg-[#090b0c] hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between">
                <code className="text-sm font-semibold text-[var(--accent)]">
                  {w.cmd}
                </code>
                {isSelected && (
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/55">{w.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Live pipeline trace */}
      <div className="rounded-2xl border border-white/10 bg-[#090b0c] p-5">
        <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-white/50">
          <span className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>EXECUTION PIPELINE · {current.cmd}</span>
          </span>
          <span className="text-[var(--accent)]">4 STAGES</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.cmd}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="grid gap-3 sm:grid-cols-4"
          >
            {current.steps.map((step, i) => (
              <div
                key={step}
                className="relative flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3"
              >
                <div>
                  <div className="font-mono text-[10px] text-white/40">
                    STAGE {i + 1}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-white">{step}</div>
                </div>
                {i < current.steps.length - 1 && (
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--accent)]/60 sm:block" />
                )}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AnimatedBenchmarks() {
  const rows = [
    {
      model: "Codex · gpt-6.3-astra",
      baseline: 19302,
      compact: 14048,
      saved: "−27.2%",
      time: "Pass (6.58s)",
    },
    {
      model: "Antigravity · gemini-helium-high",
      baseline: 19271,
      compact: 13279,
      saved: "−31.1%",
      time: "Pass (6.64s)",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => {
          const pct = Math.round((r.compact / r.baseline) * 100);
          return (
            <div
              key={r.model}
              className="rounded-2xl border border-white/10 bg-[#090b0c] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{r.model}</span>
                <span className="rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
                  {r.saved}
                </span>
              </div>

              <div className="mt-4 space-y-2.5 font-mono text-[11px]">
                <div>
                  <div className="mb-1 flex justify-between text-white/50">
                    <span>Baseline input</span>
                    <span>{r.baseline.toLocaleString()} tokens</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "100%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: EASE }}
                      className="h-full rounded-full bg-white/25"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[var(--accent)]">
                    <span>Compact mode</span>
                    <span>{r.compact.toLocaleString()} tokens</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.95, delay: 0.12, ease: EASE }}
                      className="h-full rounded-full bg-[var(--accent)]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 text-right font-mono text-[11px] text-white/45">
                {r.time}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 text-xs text-white/50 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#090b0c] px-4 py-3">
          <strong className="block font-mono text-sm text-white">16,067 → 1,600 B</strong>
          Outgoing prompt payload (−90.0%)
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#090b0c] px-4 py-3">
          <strong className="block font-mono text-sm text-white">0 tokens</strong>
          Local /verify, secret scan &amp; explain
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#090b0c] px-4 py-3">
          <strong className="block font-mono text-sm text-white">559 KB</strong>
          Total Desktop frontend bundle
        </div>
      </div>
    </div>
  );
}
