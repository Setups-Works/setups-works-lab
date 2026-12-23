import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { CheckCircle2 } from "@/components/icons";
import { APP_NAME } from "@/lib/constants";

// Auth pages (sign in / sign up / password reset) must never be indexed —
// they were ranking as "Sign in | Setups Works Lab" for the brand query.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const HIGHLIGHTS = [
  "AI mentor that reviews your code line by line",
  "135+ real interview problems across DSA & frontend",
  "Mock interviews, contests, and a spaced-repetition tracker",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      {/* ── Form column ─────────────────────────────────────────────── */}
      <div className="relative flex flex-col bg-paper px-6 py-8 sm:px-10">
        <div className="relative">
          <Logo />
        </div>

        <main className="relative flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-3">
          <span>© {new Date().getFullYear()} {APP_NAME}</span>
          <Link href="/terms" className="transition-colors hover:text-ink">Terms</Link>
          <Link href="/privacy" className="transition-colors hover:text-ink">Privacy</Link>
          <Link href="/help" className="transition-colors hover:text-ink">Help</Link>
        </footer>
      </div>

      {/* ── Brand column (desktop) — Paper & Ink ────────────────────── */}
      <div className="relative hidden border-l border-line bg-side lg:block">
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ink xl:p-16">
          {/* brand */}
          <div className="flex items-center">
            <span className="font-brand text-2xl tracking-[-0.02em] text-ink">
              {APP_NAME}
            </span>
          </div>

          {/* headline + highlights */}
          <div className="max-w-md">
            <span className="at-slate tint inline-flex items-center rounded-xs px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider">
              Your AI interview coach
            </span>
            <h2 className="mt-5 font-display text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink">
              Crack your next
              <br />
              coding interview.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
              Practice like the real thing — with an AI mentor, real problems, and
              the analytics to know exactly what to work on next.
            </p>

            <ul className="mt-8 space-y-3.5">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-start gap-3 text-[14px] text-ink-2">
                  <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-success" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* proof */}
          <div className="flex items-center gap-8 border-t border-line pt-6">
            <div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-ink">135+</div>
              <div className="text-xs text-ink-3">curated problems</div>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <div className="font-display text-2xl font-semibold text-ink">AI-graded</div>
              <div className="text-xs text-ink-3">every submission</div>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-ink">7-day</div>
              <div className="text-xs text-ink-3">free trial</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
