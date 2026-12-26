import Link from "next/link";
import { Nav } from "@/components/Nav";

const SECTIONS = [
  { id: "quick-start", label: "Quick Start" },
  { id: "providers", label: "Providers & API Keys" },
  { id: "commands", label: "Slash Commands" },
  { id: "security", label: "Security & Privacy" },
  { id: "desktop", label: "Desktop App" },
  { id: "long-runs", label: "Multi-Hour Runs" },
  { id: "researchers", label: "Notebooks & Plots" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

const COMMANDS = [
  ["/verify", "Run detected test, typecheck, lint, or build checks with plain-English failure hints."],
  ["/restore", "Restore a disk-backed snapshot with project, Git branch, and SHA-256 conflict checks."],
  ["/preview <url-or-cmd>", "Screenshot a localhost app (auto-starts/stops dev server) and display it inline."],
  ["/export evidence", "Export a Markdown report with Node version, lockfile hash, check exit codes, and changed files."],
  ["/api list|add|test|remove", "Manage OpenAI compatible API profiles (OS keychain storage, HTTPS enforcement)."],
  ["/setup", "Quick CLI starter wizard: role preset, CLI or API choice, and local-only privacy toggle."],
  ["/auth", "Check CLI sign-in status, inspect API profiles, or toggle local-only privacy mode."],
  ["/build · /fix · /ship", "Built-in workflow presets for building features, fixing bugs, and release checks."],
  ["/handoff edit", "Preview and trim handoff context with per-section byte counts before switching agents."],
  ["/parallel", "Run independent tasks concurrently inside isolated Git worktrees."],
];

export default function DocsPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <aside className="md:sticky md:top-24 md:self-start">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#98a29f]">
            Documentation
          </div>
          <nav className="flex flex-col gap-1 text-sm">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="rounded-lg px-2.5 py-1.5 text-[#98a29f] transition hover:bg-white/5 hover:text-white"
              >
                {s.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 border-t border-white/10 pt-4 text-xs text-[#98a29f]">
            <Link href="/" className="hover:text-[var(--accent)]">
              ← Back to home
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <article className="min-w-0 space-y-14 text-sm leading-relaxed text-[#c8d0cd]">
          <header className="border-b border-white/10 pb-8">
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Tria Documentation
            </h1>
            <p className="mt-2 max-w-2xl text-[#98a29f]">
              Everything you need to install, configure, secure, and get the most out
              of Tria CLI and Desktop.
            </p>
          </header>

          <section id="quick-start" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Quick Start</h2>
            <p>Install Node.js 22+ and Git, then install Tria from the repo root:</p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#111316] p-4 text-xs text-[#f3f5f4]">
{`node install.mjs
# Reopen your terminal, go to a project, and run:
tria
# Run the quick starter or check your environment:
/setup
/doctor`}
            </pre>
            <p>
              To launch the native Tauri desktop app in development mode:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#111316] p-4 text-xs text-[#f3f5f4]">
{`export RUSTUP_HOME="$PWD/desktop/.toolchain/rustup"
export CARGO_HOME="$PWD/desktop/.toolchain/cargo"
export PATH="$CARGO_HOME/bin:$PATH"
npm --prefix desktop run dev`}
            </pre>
          </section>

          <section id="providers" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Providers &amp; API Keys</h2>
            <p>
              Tria connects to official CLI subscriptions (<strong>Claude Code</strong>,{" "}
              <strong>Codex</strong>, <strong>Antigravity</strong>,{" "}
              <strong>Gemini CLI</strong>) and any <strong>OpenAI compatible</strong>{" "}
              endpoint (OpenRouter, OpenAI, Groq, DeepSeek, Ollama, LM Studio, vLLM).
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>API keys are stored in your OS keychain (macOS Keychain via <code>security -i</code> stdin, Linux <code>libsecret</code>). On Windows, use <code>keyEnv</code> environment variables.</li>
              <li><code>api-profiles.json</code> stores metadata only (<code>0600</code> permissions, symlink-checked on load).</li>
              <li>Saved profiles appear directly inside <code>/models</code> as <code>api:&lt;name&gt;</code>.</li>
              <li>OpenRouter daily spend and remaining balance load automatically in <strong>Settings → Usage &amp; Budget</strong>.</li>
            </ul>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#111316] p-4 text-xs text-[#f3f5f4]">
{`/api add openrouter my-or https://openrouter.ai/api/v1 anthropic/claude-3.7-sonnet
/api test my-or
/api list
/api remove my-or`}
            </pre>
          </section>

          <section id="commands" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Slash Commands</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-white/[0.03] text-[#98a29f]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Command</th>
                    <th className="px-4 py-3 font-medium">What it does</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {COMMANDS.map(([cmd, desc]) => (
                    <tr key={cmd}>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[var(--accent)]">
                        {cmd}
                      </td>
                      <td className="px-4 py-3">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="security" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Security &amp; Privacy</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>No OAuth token extraction:</strong> Subscriptions use only official native CLIs.</li>
              <li><strong>HTTPS &amp; redirect protection:</strong> Remote API URLs must use <code>https://</code> without embedded credentials, queries, or fragments; HTTP redirects are refused (<code>redirect: &quot;error&quot;</code>) so Bearer keys cannot leak across hosts.</li>
              <li><strong>Local-only privacy mode:</strong> Available in <strong>Settings → General</strong> and CLI <code>/auth</code>. Blocks remote API saves, tests, usage checks, and model entries — loopback only.</li>
              <li><strong>Symlink &amp; path guards:</strong> Enforced on project state files, restore snapshots, stage checkpoints, and side file previews.</li>
              <li><strong>Zero-token secret scanner:</strong> Masks leaked API keys, private keys, and <code>.env</code> edits in the Desktop <code>Changes</code> pane.</li>
            </ul>
          </section>

          <section id="desktop" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Desktop App</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>4-step starter wizard:</strong> Theme/accent (6 themes, 6 accents including Mint &amp; Teal), role preset that tunes real defaults, CLI or API setup, and optional anonymous referral poll.</li>
              <li><strong>Resizable <code>Changes</code> sidebar:</strong> Drag the left border (260px–720px, saved on release). Click any <code>.md</code> or code link to preview it on the side.</li>
              <li><strong>Per-message actions:</strong> <code>Copy</code> on every prompt and reply, <code>Undo</code> under your prompts, and <code>Dislike</code> under replies (~7-token hint on the very next prompt, cleared on chat switch).</li>
              <li><strong>Project archiving:</strong> Archive finished projects into a collapsible <code>Archived</code> section with zero data loss.</li>
            </ul>
          </section>

          <section id="long-runs" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Multi-Hour Runs &amp; Token Efficiency</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>Sleep prevention:</strong> Runs <code>caffeinate -i</code> (macOS) or <code>systemd-inhibit</code> (Linux) during workflows and releases it on exit.</li>
              <li><strong>Atomic stage checkpoints:</strong> Saves progress to <code>.tria/run-checkpoint.json</code> (redacted, <code>0600</code>, symlink-safe).</li>
              <li><strong>2× fail-fast breaker:</strong> Stops repeating the same failing check to save quota.</li>
              <li><strong>Rate-limit continuation:</strong> Switching providers after a limit passes a compact continuation packet (touched files, recent decisions, latest progress) with an explicit instruction not to rescan the repo.</li>
              <li><strong>Bounded memory:</strong> Max 5 live workers, max 120 in-memory log entries, last 3 inline base64 previews, and 50-message DOM windowing.</li>
            </ul>
          </section>

          <section id="researchers" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Notebooks &amp; Plots</h2>
            <p>
              For <code>.ipynb</code> files, Tria strips noisy outputs and execution counts so
              diffs show only cell source changes. For regenerated <code>.png</code> and{" "}
              <code>.svg</code> files, Desktop shows inline image previews (Before / After for{" "}
              <code>.svg</code>). Run <code>/export evidence</code> for a reproducible Markdown
              report including Node version and lockfile SHA-256 hash.
            </p>
          </section>

          <section id="troubleshooting" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl font-semibold text-white">Troubleshooting</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>CLI not found:</strong> Run <code>/doctor</code> and confirm the binary is on your <code>PATH</code>.</li>
              <li><strong>Session expired on Antigravity:</strong> Tria automatically starts a fresh thread with recent context, or run <code>/detach</code>.</li>
              <li><strong>Usage alerts not matching:</strong> Configure <strong>Daily / Weekly % remaining</strong> warnings in <strong>Settings → Usage &amp; Budget</strong>.</li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
