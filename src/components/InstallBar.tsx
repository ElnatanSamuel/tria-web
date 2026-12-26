"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

export function InstallBar({ command = "node install.mjs" }: { command?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div className="inline-flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#121417] px-4 py-3 shadow-lg shadow-black/40">
      <div className="flex min-w-0 items-center gap-2.5 text-sm">
        <Terminal className="h-4 w-4 shrink-0 text-[var(--accent)]" />
        <code className="truncate text-[#f3f5f4]">{command}</code>
      </div>
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#f3f5f4] transition hover:bg-white/10"
        aria-label="Copy install command"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
