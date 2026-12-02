"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  Code2,
  FileText,
  GraduationCap,
  Map,
  Sparkles,
  Star,
  Terminal,
  Users,
  X,
} from "@/components/icons";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { ArrowIcon, Eyebrow, Reveal, SectionHead } from "@/components/shared/reactbits-kit";
import { useSession } from "@/lib/auth-client";
import { APP_NAME, LANGUAGES } from "@/lib/constants";
import { FAQS, type Faq } from "./faqs";
import { LEARN_FEATURES, LEARN_STEPS, type LandingLearn } from "./lms-content";
import { formatPrice } from "@/lib/plans";
import { formatDuration, pluralize } from "@/lib/lms/format";
import {
  SiJavascript,
  SiTypescript,
  SiPython,
  SiOpenjdk,
  SiC,
  SiCplusplus,
  SiSharp,
  SiGo,
  SiPhp,
  SiRust,
  SiKotlin,
  SiSwift,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";
import { HeroCompiler } from "./hero-compiler";
import { MarketingHeader, MarketingFooter } from "./chrome";

const PricingCards = dynamic(
  () => import("@/features/subscription/pricing-cards").then((m) => m.PricingCards),
  {
    ssr: false,
    loading: () => <div className="mk-card h-96 animate-pulse" />,
  },
);

/** Brand logos for the language marquee, keyed by LANGUAGES id. */
const LANG_ICONS: Record<string, IconType> = {
  javascript: SiJavascript,
  typescript: SiTypescript,
  python: SiPython,
  java: SiOpenjdk,
  c: SiC,
  cpp: SiCplusplus,
  csharp: SiSharp,
  go: SiGo,
  php: SiPhp,
  rust: SiRust,
  kotlin: SiKotlin,
  swift: SiSwift,
};

export interface LandingProblem {
  slug: string;
  title: string;
  difficulty: string;
  category: string;
  acceptanceRate: number | null;
}

/* ── data ─────────────────────────────────────────────────────────── */

const REBRAND_BAR_KEY = "swl-rebrand-bar-dismissed";

const STATS = [
  { value: 500, suffix: "+", label: "Problems solved daily", color: "#2563EB" },
  { value: 12, suffix: "", label: "Languages supported", color: "#FF2E7E" },
  { value: 9, suffix: "", label: "AI-powered tools", color: "#06B6D4" },
  { value: 27, suffix: "+", label: "Platform features", color: "#FFAA00" },
];

const COMPANY_LOGOS = ["Google", "Meta", "Amazon", "Microsoft", "Netflix", "Uber", "Atlassian", "Apple"];
const LOGO_STYLES: [number, string][] = [[600, "-.02em"], [700, ".12em"], [400, "0"], [300, "-.03em"], [600, ".06em"], [700, "-.04em"], [400, ".02em"], [500, ".1em"]];

const AI_TOOLS = [
  { icon: GraduationCap, label: "Learning Coach", short: "Coach", desc: "Personalized guidance for your weak areas", c: "#2563EB" },
  { icon: Users, label: "Pair Programmer", short: "Pair", desc: "Conversational, real-time coding help", c: "#7C3AED" },
  { icon: Map, label: "Roadmap Generator", short: "Roadmap", desc: "A study path toward your target role", c: "#C81E5B" },
  { icon: FileText, label: "Resume Analyzer", short: "Resume", desc: "Feedback tuned to engineering roles", c: "#0F766E" },
  { icon: Code2, label: "Code Reviewer", short: "Review", desc: "Correctness, style and edge cases", c: "#B45309" },
  { icon: BarChart3, label: "Complexity Visualizer", short: "Big-O", desc: "Big-O for any snippet, explained", c: "#0E7490" },
];

/** Product cards (design §5.7): striped category panel → eyebrow → H3 → body. */
const FEATURES = [
  { tag: "EDITOR", title: "VS Code-style workspace", body: "Monaco editor with Vim mode, IntelliSense and instant verdicts.", c1: "#8DB8FF", c2: "#2563EB", ink: "#1E4FD0", mock: "SOLUTION.PY", rows: [["Language", "Python"], ["Vim mode", "On"], ["Verdict", "Accepted"]] },
  { tag: "AI MENTOR", title: "Live AI mentor", body: "Progressive hints that see your code — never the full answer.", c1: "#FFB3CF", c2: "#FF2E7E", ink: "#C81E5B", mock: "HINT 2 OF 4", rows: [["Sees your code", "Yes"], ["Full answer", "Never"], ["Streams", "Live"]] },
  { tag: "VISUALIZE", title: "See your code run", body: "Run your solution and watch it animate step by step — correct or wrong, it shows you exactly what your code does.", c1: "#8BE9F5", c2: "#06B6D4", ink: "#0E7490", mock: "STEP 3 OF 12", rows: [["Compare", "8 and 1"], ["Action", "Swap"], ["Verdict", "Correct"]] },
  { tag: "COMPILER", title: "Instant online compiler", body: "A blank editor for 12 languages with custom stdin, real stdout/stderr and runtime + memory stats. Plus a Web mode: HTML/CSS/JS, React with npm packages, and Next.js — right in the browser.", c1: "#FFE877", c2: "#FFAA00", ink: "#8A5A00", mock: "RUN RESULT", rows: [["Languages", "12"], ["Runtime", "14 ms"], ["Memory", "9.2 MB"]] },
  { tag: "MEMORY", title: "Spaced repetition", body: "SM-2 resurfaces problems right before you forget them, so patterns stick for the long term.", c1: "#C4B5FD", c2: "#7C3AED", ink: "#5B21B6", mock: "NEXT REVIEW", rows: [["Two Sum", "in 3 days"], ["LRU Cache", "tomorrow"], ["Graph BFS", "today"]] },
  { tag: "COMPETE", title: "Contests & streaks", body: "Leaderboards, XP, badges and a GitHub-style heatmap.", c1: "#86EFAC", c2: "#16A34A", ink: "#15803D", mock: "YOUR STREAK", rows: [["Current", "94 days"], ["Rank", "Top 3%"], ["XP today", "+120"]] },
  { tag: "INSIGHTS", title: "Skill analytics", body: "Weakness detection shows exactly where to focus next.", c1: "#FDBA74", c2: "#EA580C", ink: "#B45309", mock: "ACCEPTANCE", rows: [["Arrays", "91%"], ["DP", "34%"], ["Graphs", "19%"]] },
];

const TESTIMONIALS = [
  { name: "Priya S.", role: "SDE @ FAANG", avatar: "P", tag: "AI MENTOR", bg: "radial-gradient(100% 80% at 80% 0%,#7A1F2B,#1B1F25 70%)", quote: "The AI mentor is the closest thing to a senior engineer next to you. Finally internalized sliding window." },
  { name: "Marcus T.", role: "Frontend Engineer", avatar: "M", tag: "FRONTEND", bg: "radial-gradient(100% 80% at 80% 0%,#1F3F7A,#1B1F25 70%)", quote: "Every other platform ignores frontend folks. The sandbox challenges with AI design review are exactly what I needed." },
  { name: "Aditi R.", role: "CS Student", avatar: "A", tag: "STREAKS", bg: "radial-gradient(100% 80% at 80% 0%,#1F6B56,#1B1F25 70%)", quote: "94-day streak and counting — went from failing easies to clearing mediums in one sitting." },
  { name: "Rohan K.", role: "Backend Dev → SDE-2", avatar: "R", tag: "SPACED REPETITION", bg: "radial-gradient(100% 80% at 80% 0%,#6B4A1F,#1B1F25 70%)", quote: "Pair Programmer plus spaced repetition changed how I retain algorithms. Stopped forgetting patterns." },
  { name: "Sara M.", role: "Final Year Student", avatar: "S", tag: "STUDY PLANNER", bg: "radial-gradient(100% 80% at 80% 0%,#5B1F7A,#1B1F25 70%)", quote: "Generated my entire 8-week study plan in 30 seconds. It even accounted for my weak topics." },
  { name: "James L.", role: "Senior SDE", avatar: "J", tag: "ANALYTICS", bg: "radial-gradient(100% 80% at 80% 0%,#1F5B7A,#1B1F25 70%)", quote: "Weakness detection put my graph acceptance at 20%. Three weeks later it's 85%. Data-driven practice works." },
];

// FAQs live in ./faqs so the home page can also emit FAQPage JSON-LD (SEO).

const STEPS = [
  { n: "01", title: "Create your free account", body: "Sign up with email, Google or GitHub. Pick your track: DSA, Frontend, or both. Takes 30 seconds.", bg: "linear-gradient(160deg,#3B4A6B,#1B1F25)" },
  { n: "02", title: "Solve, practice, and learn", body: "Code in a full editor. The AI mentor gives hints. Spaced repetition locks in patterns.", bg: "linear-gradient(160deg,#2F5D4A,#14201A)" },
  { n: "03", title: "Level up and get hired", body: "Earn XP, keep streaks, climb leaderboards, and walk into any interview prepared.", bg: "linear-gradient(160deg,#6B4A3B,#1F1714)" },
];

/* ── helpers ──────────────────────────────────────────────────────── */

/** Light count-up (no deps): animates once when scrolled into view. */
function CountUp({ to, duration = 1.4 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) {
      if (reduce) setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / (duration * 1000));
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to, duration]);
  return <span ref={ref}>{n}</span>;
}

/** Two-row-capable logo marquee: duplicated track, translateX(-50%), pause on hover. */
function Marquee({ items, reverse, label }: { items: { key: string; node: ReactNode }[]; reverse?: boolean; label: string }) {
  return (
    <div className="mk-mq-wrap overflow-hidden" role="group" aria-label={label}>
      <div className={cn("mk-mq", reverse && "mk-mq-r")}>
        {[0, 1].map((copy) =>
          items.map((it) => (
            <div key={`${copy}-${it.key}`} className="mk-mq-cell" aria-hidden={copy === 1 || undefined}>
              {it.node}
            </div>
          )),
        )}
      </div>
    </div>
  );
}

/* ── mock visuals (token-driven: work on light, dark and inverted cards) ── */

const mockShell = "overflow-hidden rounded-lg border border-[var(--mk-line)] bg-[var(--mk-card)]";
const mockBar = "flex items-center gap-1.5 border-b border-[var(--mk-line)] px-4 py-2.5";
const mockText = "text-[var(--mk-ink-2)]";
const mockMeta = "text-[var(--mk-muted)]";
const mockDots = (
  <>
    <span className="size-2.5 rounded-full bg-[#ff5f57]" />
    <span className="size-2.5 rounded-full bg-[#febc2e]" />
    <span className="size-2.5 rounded-full bg-[#28c840]" />
  </>
);
const sunBadge = "inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 text-[10px] font-bold text-[#0e1013]";
const sunBg: CSSProperties = { background: "linear-gradient(76deg,#ffd02e,#ffaa00)" };

function EditorMock() {
  return (
    <div className={mockShell}>
      <div className={mockBar}>
        {mockDots}
        <span className={cn("ml-2 font-mono text-xs", mockMeta)}>solution.py</span>
        <span className={cn("ml-auto", sunBadge)} style={sunBg}>AI</span>
      </div>
      <pre tabIndex={0} className={cn("overflow-x-auto p-4 font-mono text-[12px] leading-relaxed sm:p-5 sm:text-[12.5px]", mockText)}>
{`def maxProfit(prices):
    min_price = float("inf")
    max_profit = 0
    for price in prices:
        min_price = min(min_price, price)
        max_profit = max(max_profit, price - min_price)
    return max_profit`}
      </pre>
      <div className={cn("flex items-center gap-2 border-t border-[var(--mk-line)] px-5 py-3 text-xs", mockMeta)}>
        <Check className="size-4 text-[#16a34a]" />
        12/12 test cases passed · 48 ms · beats 97%
      </div>
    </div>
  );
}

function CompilerMock() {
  return (
    <div className={mockShell}>
      <div className={mockBar}>
        {mockDots}
        <span className={cn("ml-2 font-mono text-xs", mockMeta)}>main.py</span>
        <span className={cn("ml-auto", sunBadge)} style={sunBg}>Run ▶</span>
      </div>
      <pre tabIndex={0} className={cn("overflow-x-auto px-5 py-4 font-mono text-[12px] leading-relaxed", mockText)}>
{`name = input()
print(f"Hello, {name}!")
for i in range(3):
    print(i * i)`}
      </pre>
      <div className="border-t border-[var(--mk-line)] bg-[#0e1013] px-5 py-3 font-mono text-[11.5px] leading-relaxed text-neutral-300">
        <div className="text-neutral-400">{"// output"}</div>
        <div>Hello, Ada!</div>
        <div>0</div>
        <div>1</div>
        <div>4</div>
      </div>
      <div className={cn("flex items-center gap-2 border-t border-[var(--mk-line)] px-5 py-2.5 text-xs", mockMeta)}>
        <span className="size-1.5 rounded-full bg-[#28c840]" />
        exited 0 · 14 ms · 9.2 MB
      </div>
    </div>
  );
}

function MentorChatMock() {
  const me = "ml-10 rounded-lg rounded-br-sm bg-[var(--mk-surface-3)] px-3.5 py-2.5 text-[13px] text-[var(--mk-ink)]";
  const ai = "mr-8 rounded-lg rounded-bl-sm px-3.5 py-2.5 text-[13px] font-medium text-[#0e1013]";
  return (
    <div className={cn(mockShell, "space-y-2.5 p-4")}>
      <div className={me}>Why is this O(n²)?</div>
      <div className={ai} style={sunBg}>Think about what you re-compute on every pass. What structure gives O(1) lookups?</div>
      <div className={me}>A hash map of complements!</div>
      <div className={ai} style={sunBg}>Exactly — one pass, O(n). Try it, then we can talk edge cases. ✓</div>
    </div>
  );
}

function AnalyticsMock() {
  return (
    <div className={cn(mockShell, "p-5")}>
      <div className="space-y-2.5">
        {[["Arrays", 91], ["Strings", 78], ["DP", 34], ["Graphs", 19]].map(([t, v]) => (
          <div key={t as string}>
            <div className={cn("mb-1 flex justify-between text-[11px]", mockMeta)}><span>{t}</span><span className="tabular-nums">{v as number}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--mk-surface-3)]">
              <div className="h-full rounded-full" style={{ width: `${v}%`, background: "linear-gradient(90deg,#FFD400,#FF9500)" }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-12 gap-1">
        {Array.from({ length: 24 }).map((_, i) => {
          const on = [2, 3, 4, 7, 8, 9, 13, 14, 16, 17, 21, 22].includes(i);
          return <span key={i} className={cn("aspect-square rounded-[3px]", !on && "bg-[var(--mk-surface-3)]")} style={on ? { background: "#FFAA00" } : undefined} />;
        })}
      </div>
    </div>
  );
}

const VIZ_FRAMES = [
  { arr: [5, 2, 8, 1, 6], hi: [0, 1], note: "Compare 5 and 2 → swap" },
  { arr: [2, 5, 8, 1, 6], hi: [2, 3], note: "Compare 8 and 1 → swap" },
  { arr: [2, 5, 1, 8, 6], hi: [3, 4], note: "Compare 8 and 6 → swap" },
  { arr: [2, 5, 1, 6, 8], hi: [4], note: "Largest bubbled to the end ✓" },
];

/** Auto-cycling mini algorithm visualizer (respects reduced motion). */
function VisualizerMock() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % VIZ_FRAMES.length), 1100);
    return () => clearInterval(t);
  }, [reduce]);
  const f = VIZ_FRAMES[i];
  return (
    <div className={mockShell}>
      <div className={mockBar}>
        {mockDots}
        <span className={cn("ml-2 font-mono text-xs", mockMeta)}>visualizer.run</span>
        <span className={cn("ml-auto", sunBadge)} style={sunBg}><Sparkles className="size-2.5" /> live</span>
      </div>
      <div className="p-5">
        <div className="flex h-28 items-end justify-center gap-2">
          {f.arr.map((v, idx) => {
            const active = f.hi.includes(idx);
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <motion.div
                  layout
                  animate={{ height: 20 + (v / 8) * 80 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  className="flex w-7 items-start justify-center rounded-[4px] pt-1 text-[11px] font-semibold tabular-nums text-[#0e1013]"
                  style={{ background: active ? "linear-gradient(#FFD400,#FF9500)" : "var(--mk-surface-3)", color: active ? "#0e1013" : "var(--mk-ink-2)" }}
                >
                  {v}
                </motion.div>
                <span className={cn("text-[9px]", mockMeta)}>{idx}</span>
              </div>
            );
          })}
        </div>
        <p className={cn("mt-3 rounded bg-[var(--mk-surface-3)] px-3 py-1.5 text-center text-[11px]", mockText)}>{f.note}</p>
      </div>
    </div>
  );
}

/** Floating white mini-card over the hero showcase (design §6). */
function FloatChip({ className, children, delay = 0 }: { className?: string; children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn("mk-card absolute z-10 hidden items-center gap-2 px-3.5 py-2 text-xs font-semibold lg:flex", className)}
      style={{ boxShadow: "0 0 0 4px rgba(255,255,255,.42), 0 0 0 4.5px rgba(10,14,24,.22)" }}
      animate={reduce ? undefined : { y: [0, -6, 0] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/** Metric pill (design §6): crossfades through the headline stats every ~4s. */
function MetricPill() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % STATS.length), 4000);
    return () => clearInterval(t);
  }, [reduce]);
  const s = STATS[i];
  return (
    <div
      className="relative inline-flex min-h-[34px] max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-0.5 overflow-hidden rounded-full border px-4 py-1.5 text-[12px] font-semibold tracking-[0.06em]"
      style={{ borderColor: "var(--mk-line)", color: "var(--mk-ink)" }}
      aria-live="off"
    >
      <span className="size-2.5 rounded-[2px]" style={{ background: s.color }} />
      <span>{APP_NAME.toUpperCase()}</span>
      <span className="h-4 w-px" style={{ background: "var(--mk-line)" }} />
      <span className="text-[13px] tabular-nums" style={{ color: s.color }}>{s.value}{s.suffix}</span>
      <span className="uppercase" style={{ color: "var(--mk-muted)" }}>{s.label}</span>
      {!reduce && <span key={i} className="mk-anim absolute bottom-0 left-0 h-[2px]" style={{ background: s.color, animation: "mk-progress 4s linear forwards" }} />}
    </div>
  );
}

/* ── page ─────────────────────────────────────────────────────────── */

export function Landing({ problems, totalProblems, featuresByPlan, paymentsEnabled, learn, extraFaqs = [] }: { problems: LandingProblem[]; totalProblems: number; featuresByPlan?: Record<"free" | "go" | "plus", { text: string; included: boolean }[]>; paymentsEnabled?: boolean; learn?: LandingLearn; extraFaqs?: Faq[] }) {
  const faqs = [...FAQS, ...extraFaqs];
  // Read auth on the client so the page itself can be statically rendered (no
  // per-request server work) — the header CTA hydrates to the right state.
  const { data: session } = useSession();
  const signedIn = !!session?.user;
  const ctaHref = signedIn ? "/dashboard" : "/register";
  const [showRebrand, setShowRebrand] = useState(true);
  const [active, setActive] = useState(0);
  useEffect(() => {
    try {
      if (localStorage.getItem(REBRAND_BAR_KEY)) setShowRebrand(false);
    } catch {}
  }, []);
  const dismissRebrand = useCallback(() => {
    setShowRebrand(false);
    try {
      localStorage.setItem(REBRAND_BAR_KEY, "1");
    } catch {}
  }, []);

  const langItems = LANGUAGES.slice(0, 12).map((lang, i) => {
    const Icon = LANG_ICONS[lang.id];
    return {
      key: lang.id,
      node: (
        <>
          {Icon ? <Icon className="size-5 text-[#FFAA00]" aria-hidden /> : null}
          <span style={{ fontWeight: LOGO_STYLES[i % 8][0], letterSpacing: LOGO_STYLES[i % 8][1] }}>{lang.label}</span>
        </>
      ),
    };
  });
  const companyItems = COMPANY_LOGOS.map((name, i) => ({
    key: name,
    node: <span style={{ fontWeight: LOGO_STYLES[i][0], letterSpacing: LOGO_STYLES[i][1] }}>{name}</span>,
  }));

  const promo = showRebrand ? (
    <div style={{ background: "var(--mk-bar)", color: "#fff", fontSize: 14 }}>
      <div className="mk-wrap relative flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 py-3 pr-12">
        <span className="rounded-[3px] border border-dashed border-[#8a8f99] px-2 py-[3px] text-[12px] font-bold tracking-[0.06em]">REBRAND</span>
        <span className="text-[#d5d8de]">CodeForge AI is now <strong className="font-semibold text-white">Setups Works Lab</strong><span className="hidden sm:inline"> — same platform, new name and home at labs.setups.works</span></span>
        <Link href="/changelog" className="font-semibold text-white underline-offset-4 hover:underline">→ Learn more</Link>
        <button type="button" onClick={dismissRebrand} aria-label="Dismiss announcement" className="absolute right-4 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded hover:bg-white/15">
          <X className="size-4" />
        </button>
      </div>
    </div>
  ) : null;

  const stripe = (c1: string, c2: string) => ({ "--c1": c1, "--c2": c2 }) as CSSProperties;

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--mk-surface)] text-[var(--mk-ink)] antialiased selection:bg-[#FFD400]/40">
      <MarketingHeader promo={promo} />

      <main>
        {/* ── HERO ───────────────────────────────────────────────────── */}
        <section className="relative text-center" style={{ padding: "clamp(56px,8vw,104px) 0 56px" }}>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(55%_70%_at_50%_0%,var(--mk-glow),transparent)]" />
          <div className="mk-wrap relative">
            <Reveal><MetricPill /></Reveal>
            <h1 className="mx-auto mt-7 max-w-[1000px] text-balance text-[clamp(38px,5.4vw,72px)] text-[var(--mk-ink)]">
              Master coding interviews <span className="mk-grad-text">with AI.</span>
            </h1>
            <Reveal delay={0.06}>
              <p className="mk-lead mx-auto mt-6 max-w-[730px]">
                <strong className="font-semibold text-[var(--mk-ink)]">{APP_NAME}</strong> combines LeetCode-style problems, an online compiler, AI pair programming, spaced repetition and skill analytics — all free.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link href={ctaHref} className="mk-btn mk-btn-sun"><ArrowIcon />Start for Free</Link>
                <Link href="/compiler" className="mk-btn mk-btn-ghost" style={{ padding: "16px 24px", height: "auto", fontSize: 16 }}>Try the Compiler</Link>
              </div>
              <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[14px] text-[var(--mk-muted)]">
                {["No credit card", "12 languages", "Instant compiler", "9 AI tools"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5"><Check className="size-4 text-[#FFAA00]" aria-hidden /> {item}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* showcase: a REAL working JS playground inside the striped frame */}
          <div className="mk-wrap relative mt-14">
            <Reveal>
              <div className="relative mx-auto max-w-[920px]">
                <div className="mk-frame text-left" style={{ padding: "clamp(16px,4vw,48px)" }}>
                  <HeroCompiler />
                </div>
                <FloatChip className="-left-10 top-20" delay={0.2}><span className="size-2 rounded-full bg-[#FFAA00]" /> 94-day streak</FloatChip>
                <FloatChip className="-right-10 top-1/2" delay={1}><Bot className="size-4 text-[#FFAA00]" /> AI hint ready</FloatChip>
                <FloatChip className="-bottom-4 -left-6" delay={1.6}><span className="mk-chip mk-chip-ok">Top 3%</span> rank</FloatChip>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── MARQUEES ───────────────────────────────────────────────── */}
        <section aria-label="Languages and companies" style={{ borderTop: "1px solid var(--mk-line)", borderBottom: "1px solid var(--mk-line)" }}>
          <div className="px-3 py-3 text-center text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--mk-ink-2)]" style={{ background: "var(--mk-surface-3)", borderBottom: "1px solid var(--mk-line)" }}>
            12 languages · engineers at world-class companies practice here
          </div>
          <div style={{ borderBottom: "1px solid var(--mk-line)" }}><Marquee items={langItems} label="Supported programming languages" /></div>
          <Marquee items={companyItems} reverse label="Companies whose engineers practice here" />
        </section>

        {/* stats strip */}
        <section aria-label="Platform in numbers" style={{ borderBottom: "1px solid var(--mk-line)" }}>
          <div className="mk-wrap grid grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={s.label} className={cn("px-6 py-9 text-center", i % 2 === 1 && "border-l", i >= 2 && "border-t lg:border-t-0", i > 0 && "lg:border-l")} style={{ borderColor: "var(--mk-line)" }}>
                <p className="text-[clamp(36px,4vw,48px)] font-light leading-none tracking-[-0.04em] tabular-nums"><CountUp to={s.value} />{s.suffix}</p>
                <p className="mt-2 text-[13px] text-[var(--mk-muted)]">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── FEATURES · product cards ───────────────────────────────── */}
        <section id="features" className="mk-sec" style={{ borderTop: 0 }}>
          <div className="mk-wrap">
            <SectionHead eyebrow="Features" title="27+ features. Zero paywalls." sub="One platform for algorithms, the instant compiler, AI tools, community and analytics." />
            <div className="mt-12 grid gap-5 text-left" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
              {FEATURES.map((f, i) => (
                <Reveal key={f.tag} delay={(i % 3) * 0.06} className="h-full">
                  <article className="mk-card flex h-full flex-col p-3.5">
                    <div className="mk-stripe flex h-[200px] items-center justify-center rounded-md p-5" style={stripe(f.c1, f.c2)}>
                      <div className="w-full max-w-[230px] rounded-lg bg-white p-3 text-[#0e1013]" style={{ boxShadow: "0 10px 24px -12px rgba(8,20,70,.5)" }}>
                        <div className="text-[11px] font-bold tracking-[0.08em]" style={{ color: f.ink }}>{f.mock}</div>
                        {f.rows.map(([a, b]) => (
                          <div key={a} className="mt-1.5 flex justify-between border-t border-[#EEF0F3] py-[7px] text-[12px]">
                            <span className="text-[#3a3f48]">{a}</span>
                            <b style={{ color: f.ink }}>{b}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="px-2.5 pb-3 pt-5">
                      <div className="mk-eb !text-[12px]" style={{ color: "var(--mk-ink-2)" }}>
                        <span className="size-[9px] rounded-[2px]" style={{ background: f.c2 }} />{f.tag}
                      </div>
                      <h3 className="mk-h3 mt-2.5">{f.title}</h3>
                      <p className="mt-2 text-[16px] leading-[1.55] text-[var(--mk-muted)]">{f.body}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
              <Reveal delay={0.06} className="h-full">
                <div className="mk-inv flex h-full min-h-[320px] flex-col justify-between p-7">
                  <span className="mk-eb !text-[12px]" style={{ color: "#cdd1d8" }}><span aria-hidden className="mk-eb-mark" />And more</span>
                  <div>
                    <h3 className="text-[30px] font-light leading-[1.15] tracking-[-0.03em]">27+ features, and still counting.</h3>
                    <Link href="/changelog" className="mk-link mt-6 inline-block !text-white">→ See the changelog</Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── WORKFLOW · bento ───────────────────────────────────────── */}
        <section id="workflow" className="mk-sec mk-bg-2">
          <div className="mk-wrap">
            <SectionHead eyebrow="The workflow" title="Everything, one scroll away" sub="Write, run, learn and track — the full loop, in one workspace." />
            <div className="mt-12 flex flex-wrap gap-5">
              <Reveal className="min-w-0 flex-[1.4_1_520px]">
                <div className="mk-card h-full p-7">
                  <span className="mk-meta flex items-center gap-2"><Code2 className="size-4" aria-hidden /> Editor</span>
                  <h3 className="mt-3 text-[30px] font-light leading-[1.15] tracking-[-0.03em]">VS Code-style editor</h3>
                  <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-[var(--mk-muted)]">Full IntelliSense, Vim mode, 12 languages, hidden test cases and instant verdicts — zero config.</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[var(--mk-ink-2)]">
                    {["IntelliSense + Emmet", "Vim keybindings", "Instant verdicts"].map((b) => (<li key={b} className="flex items-center gap-1.5"><Check className="size-4 text-[#FFAA00]" aria-hidden />{b}</li>))}
                  </ul>
                  <div className="mt-6"><EditorMock /></div>
                </div>
              </Reveal>
              <Reveal delay={0.06} className="min-w-0 flex-[1_1_360px]">
                <div className="mk-card flex h-full flex-col gap-4 p-7">
                  <span className="mk-meta flex items-center gap-2"><Bot className="size-4" aria-hidden /> AI mentor</span>
                  <h3 className="text-[30px] font-light leading-[1.15] tracking-[-0.03em]">AI mentor that never spoils</h3>
                  <p className="text-[16px] leading-[1.6] text-[var(--mk-muted)]">Progressive hints that read your exact code and output — concept, approach, edge cases, optimization.</p>
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[var(--mk-ink-2)]">
                    {["Sees your code live", "Streams in real time", "On-topic by design"].map((b) => (<li key={b} className="flex items-center gap-1.5"><Check className="size-4 text-[#FFAA00]" aria-hidden />{b}</li>))}
                  </ul>
                  <div className="mt-auto pt-2"><MentorChatMock /></div>
                </div>
              </Reveal>
            </div>

            <div className="mt-5 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
              {[
                { icon: Terminal, meta: "Compiler", title: "Instant online compiler", desc: "A blank editor, custom stdin and a secure cloud sandbox — plus a Web mode for HTML/CSS/JS, React and Next.js.", bullets: ["Custom stdin", "React + npm deps", "Next.js in-browser"], mock: <CompilerMock />, inv: false },
                { icon: Sparkles, meta: "Visualize", title: "Watch your code run", desc: "Run your solution and see it animate step by step. If it's right, watch how it works; if it's wrong, see exactly where it breaks.", bullets: ["Animated on every run", "Pinpoints the bug", "Correct-vs-wrong verdict"], mock: <VisualizerMock />, inv: true },
                { icon: BarChart3, meta: "Insights", title: "Analytics + spaced repetition", desc: "Weakness detection tells you where to focus; SM-2 resurfaces problems right before you forget.", bullets: ["Weakness detection", "SM-2 scheduling", "Streak heatmap"], mock: <AnalyticsMock />, inv: false },
              ].map((f, i) => (
                <Reveal key={f.title} delay={i * 0.06} className="h-full">
                  <div className={cn("flex h-full flex-col p-7", f.inv ? "mk-inv" : "mk-card")}>
                    <span className="mk-meta flex items-center gap-2"><f.icon className="size-4" aria-hidden /> {f.meta}</span>
                    <h3 className="mt-3 text-[22px] font-light tracking-[-0.02em]">{f.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{f.desc}</p>
                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-[var(--mk-ink-2)]">
                      {f.bullets.map((b) => (<li key={b} className="flex items-center gap-1.5"><Check className="size-3.5 text-[#FFAA00]" aria-hidden />{b}</li>))}
                    </ul>
                    <div className="mt-auto pt-6">{f.mock}</div>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href={ctaHref} className="mk-btn mk-btn-dark mk-btn-lg"><ArrowIcon className="size-3.5" />Start for Free</Link>
            </div>
          </div>
        </section>

        {/* ── COURSES ───────────────────────────────────────────────── */}
        {learn && (
          <section id="learn" className="mk-sec">
            <div className="mk-wrap">
              <SectionHead
                eyebrow="Courses"
                title="Learn with real courses, then practise on real problems"
                sub="Video lessons, coding exercises, quizzes and certificates — in the same workspace you already practise in."
              />
              <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {LEARN_STEPS.map((step, i) => (
                  <Reveal key={step.title} delay={i * 0.06} className="h-full">
                    <li className="mk-card h-full list-none p-6">
                      <span className="flex size-8 items-center justify-center rounded-full text-sm font-bold text-[#0e1013]" style={{ background: "linear-gradient(135deg,#FFD400,#FFAA00)" }}>{i + 1}</span>
                      <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{step.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{step.desc}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>

              {learn.courses.length > 0 && (
                <div className="mt-14">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <h3 className="mk-h3 !text-[30px]">Start with a course</h3>
                    <Link href="/courses" className="mk-link">→ Browse all {learn.total} {learn.total === 1 ? "course" : "courses"}</Link>
                  </div>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {learn.courses.map((c, i) => (
                      <Reveal key={c.slug} delay={(i % 3) * 0.06} className="h-full">
                        <Link href={`/courses/${c.slug}`} className="mk-card group flex h-full flex-col overflow-hidden no-underline transition-transform hover:-translate-y-0.5">
                          <div className="aspect-video w-full bg-[var(--mk-surface-3)]">
                            {c.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.thumbnailUrl} alt="" loading="lazy" className="size-full object-cover" />
                            ) : (
                              <div className="flex size-full items-center justify-center text-[var(--mk-subtle)]"><GraduationCap className="size-10" /></div>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col gap-1.5 p-5">
                            {c.level && <span className="mk-meta">{c.level}</span>}
                            <h4 className="line-clamp-2 text-[18px] font-medium leading-snug tracking-[-0.01em]">{c.title}</h4>
                            {c.subtitle && <p className="line-clamp-2 text-[15px] text-[var(--mk-muted)]">{c.subtitle}</p>}
                            <div className="mt-auto flex flex-wrap items-center gap-x-3 pt-3 text-[12px] text-[var(--mk-muted)]">
                              {c.ratingCount > 0 && c.ratingAvg != null && <span className="flex items-center gap-1"><Star className="size-3 text-[#FFAA00]" /> {c.ratingAvg.toFixed(1)} ({c.ratingCount})</span>}
                              {c.lessonCount > 0 && <span>{pluralize(c.lessonCount, "lesson")}</span>}
                              {c.durationS > 0 && <span>{formatDuration(c.durationS)}</span>}
                            </div>
                            <p className="text-[20px] font-light tracking-[-0.02em]">{formatPrice(c.priceInr)}</p>
                          </div>
                        </Link>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {LEARN_FEATURES.map((f, i) => (
                  <Reveal key={f.title} delay={(i % 4) * 0.06} className="h-full">
                    <div className="mk-card h-full p-6">
                      <span className="flex size-10 items-center justify-center rounded-md" style={{ background: "var(--mk-surface-3)" }}><f.icon className="size-5 text-[#FFAA00]" /></span>
                      <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{f.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{f.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>

              {(learn.hasPlanIncluded || learn.hasBundles) && (
                <p className="mt-8 text-center text-[15px] text-[var(--mk-muted)]">
                  {learn.hasPlanIncluded && "Some courses are included with the Go and Plus plans. "}
                  {learn.hasBundles && "Save more with course bundles."}
                </p>
              )}
              <div className="mt-8 flex justify-center">
                <Link href="/courses" className="mk-btn mk-btn-dark mk-btn-lg"><ArrowIcon className="size-3.5" />Explore courses</Link>
              </div>
            </div>
          </section>
        )}

        {/* ── AI SUITE · constellation ──────────────────────────────── */}
        <section id="ai" className="mk-sec text-center">
          <div className="mk-wrap">
            <SectionHead eyebrow="AI Suite" title="9 AI tools. One platform." sub="From personalized coaching to pair programming — AI is woven into every part of your practice." />
            <Reveal>
              <div className="relative mx-auto mt-14 h-[300px] w-full max-w-[760px]" role="img" aria-label="Six AI tools connected to the Setups Works Lab hub">
                <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {[16, 50, 84].map((y) => (
                    <g key={y}>
                      <line x1="12" y1={y} x2="50" y2="50" stroke="#E5CC80" strokeWidth="1" vectorEffect="non-scaling-stroke" className="mk-anim" style={{ animation: "mk-pulse 3.6s ease-in-out infinite" }} />
                      <line x1="88" y1={y} x2="50" y2="50" stroke="#E5CC80" strokeWidth="1" vectorEffect="non-scaling-stroke" className="mk-anim" style={{ animation: "mk-pulse 3.6s ease-in-out infinite 1.2s" }} />
                    </g>
                  ))}
                </svg>
                {/* hub: brand mark in concentric gold rings */}
                <div className="absolute left-1/2 top-1/2 flex size-[150px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border sm:size-[220px]" style={{ borderColor: "#EAD9A5" }}>
                  <div className="flex size-[108px] items-center justify-center rounded-full border sm:size-[160px]" style={{ borderColor: "#E5CC80" }}>
                    <div className="flex size-[68px] items-center justify-center rounded-full bg-[var(--mk-card)] sm:size-[96px]" style={{ boxShadow: "0 0 0 2px #D4A82A,0 10px 30px -10px rgba(212,168,42,.8)" }}>
                      <svg width="36" height="36" viewBox="0 0 26 26" role="img" aria-label={APP_NAME}>
                        <circle cx="9.5" cy="13" r="6.5" fill="none" stroke="#FFB800" strokeWidth="3" />
                        <circle cx="16.5" cy="13" r="6.5" fill="none" stroke="var(--mk-ink)" strokeWidth="3" />
                      </svg>
                    </div>
                  </div>
                </div>
                {AI_TOOLS.map((t, i) => {
                  const left = i < 3;
                  const y = [16, 50, 84][i % 3];
                  return (
                    <div key={t.label} className="mk-card absolute flex size-16 -translate-y-1/2 flex-col items-center justify-center gap-1 sm:size-[72px]" style={{ top: `${y}%`, [left ? "left" : "right"]: 0 }}>
                      <span className="flex size-7 items-center justify-center rounded-md text-white" style={{ background: t.c }}><t.icon className="size-4" aria-hidden /></span>
                      <span className="text-[9px] text-[var(--mk-muted)]">{t.short}</span>
                    </div>
                  );
                })}
              </div>
            </Reveal>
            <div className="mt-14 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
              {AI_TOOLS.map((tool, i) => (
                <Reveal key={tool.label} delay={(i % 3) * 0.06} className="h-full">
                  <div className="mk-card h-full p-6">
                    <span className="flex size-10 items-center justify-center rounded-md text-white" style={{ background: tool.c }}>
                      <tool.icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[20px] font-light tracking-[-0.02em]">{tool.label}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{tool.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-10"><Link href="/ai-tools" className="mk-link">→ Explore all AI tools</Link></div>
          </div>
        </section>

        {/* ── HOW IT WORKS · tall dark cards ────────────────────────── */}
        <section className="mk-sec">
          <div className="mk-wrap">
            <SectionHead eyebrow="How it works" title="From zero to offer in three steps" align="left" />
            <div className="mt-10 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))" }}>
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={i * 0.06} className="h-full">
                  <div className="flex h-full min-h-[340px] flex-col justify-between rounded-lg p-[22px] text-white" style={{ background: `linear-gradient(180deg,rgba(14,16,19,.1),rgba(14,16,19,.85)),${step.bg}` }}>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.12em]">Step {step.n}</span>
                    <div>
                      <span className="block text-[48px] font-light leading-none tracking-[-0.04em]">{step.n}</span>
                      <h3 className="mt-4 text-[22px] font-light tracking-[-0.02em]">{step.title}</h3>
                      <p className="mt-2 text-[15px] leading-[1.55] text-[#e4e7ec]">{step.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── PROBLEMS PREVIEW ──────────────────────────────────────── */}
        {problems.length > 0 && (
          <section className="mk-sec mk-bg-2">
            <div className="mk-wrap grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
              <Reveal>
                <Eyebrow>Problem bank</Eyebrow>
                <h2 className="mk-h2 mk-h2-left">
                  <span className="mk-grad-text tabular-nums"><CountUp to={totalProblems} duration={1.2} />+</span> real interview questions, ready to run.
                </h2>
                <p className="mk-lead mt-5 max-w-[520px]">DSA classics, JavaScript deep-dives and React pattern exercises — every problem executes against hidden test cases in the cloud.</p>
                <Link href="/problems" className="mk-btn mk-btn-dark mk-btn-lg mt-8"><ArrowIcon className="size-3.5" />Browse All Problems</Link>
              </Reveal>
              <Reveal delay={0.06} className="mk-card overflow-hidden">
                {problems.map((problem, index) => (
                  <Link
                    key={problem.slug}
                    href={`/problems/${problem.slug}`}
                    className="group flex items-center gap-3 px-5 py-4 no-underline transition-colors hover:bg-[var(--mk-surface-2)]"
                    style={index !== 0 ? { borderTop: "1px solid var(--mk-line)" } : undefined}
                  >
                    <span className="font-mono text-xs tabular-nums text-[var(--mk-subtle)]">{String(index + 1).padStart(2, "0")}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-medium text-[var(--mk-ink)]">{problem.title}</p>
                      <p className="text-xs text-[var(--mk-muted)]">{problem.category}</p>
                    </div>
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <ArrowUpRight className="size-4 text-[var(--mk-subtle)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </Reveal>
            </div>
          </section>
        )}

        {/* ── TESTIMONIALS · accordion gallery ──────────────────────── */}
        <section className="mk-sec text-center">
          <div className="mk-wrap">
            <SectionHead eyebrow="In their words" title="Loved by thousands of coders" />
            <Reveal>
              <div className="mx-auto mt-12 flex max-w-[1100px] gap-3 text-left">
                {TESTIMONIALS.map((t, i) =>
                  i === active ? (
                    <figure
                      key={t.name}
                      className="mk-inv flex min-h-[400px] min-w-0 flex-1 flex-col justify-end gap-6 !rounded-[10px] p-[clamp(24px,4vw,44px)] transition-[flex-grow] duration-300"
                      style={{ background: t.bg }}
                      aria-live="polite"
                    >
                      <span className="self-start rounded-[3px] border border-white/45 px-2.5 py-[5px] text-[12px] font-bold tracking-[0.08em]">{t.tag}</span>
                      <blockquote className="m-0 max-w-[560px] text-[clamp(17px,1.6vw,20px)] leading-[1.6]">“{t.quote}”</blockquote>
                      <figcaption className="flex items-center gap-3.5">
                        <span className="flex size-12 items-center justify-center rounded-full bg-[#3a3f48] text-[16px] font-semibold">{t.avatar}</span>
                        <span>
                          <span className="block font-semibold">{t.name}</span>
                          <span className="block text-[14px] text-[#c9cdd4]">{t.role}</span>
                        </span>
                      </figcaption>
                    </figure>
                  ) : (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Show testimonial from ${t.name}`}
                      className="mk-hide-sm flex w-14 flex-none cursor-pointer items-center justify-center rounded-lg border-0 transition-colors hover:brightness-95"
                      style={{ background: "var(--mk-surface-3)" }}
                    >
                      <span className="whitespace-nowrap text-[16px] text-[var(--mk-ink-2)]" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>{t.name}</span>
                    </button>
                  ),
                )}
              </div>
              <div className="mk-show-sm mt-4 flex justify-center gap-2" role="tablist" aria-label="Testimonials">
                {TESTIMONIALS.map((t, i) => (
                  <button key={t.name} type="button" role="tab" aria-selected={i === active} aria-label={t.name} onClick={() => setActive(i)} className="size-2.5 rounded-full border-0 p-0" style={{ background: i === active ? "var(--mk-ink)" : "var(--mk-line)" }} />
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── PRICING ───────────────────────────────────────────────── */}
        <section id="pricing" className="mk-sec mk-bg-2">
          <div className="mk-wrap mk-wrap-md">
            <SectionHead eyebrow="Pricing" title="Start free, level up fast." sub="7-day free trial on all paid plans — you're not charged until it ends, and you can cancel anytime." />
            <Reveal delay={0.06} className="mt-12">
              <PricingCards featuresByPlan={featuresByPlan} paymentsEnabled={paymentsEnabled} />
            </Reveal>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────── */}
        <section id="faq" className="mk-sec">
          <div className="mk-wrap flex flex-wrap gap-12">
            <div className="min-w-0 flex-[1_1_360px]">
              <div className="lg:sticky lg:top-24">
                <Eyebrow>FAQ</Eyebrow>
                <h2 className="mt-4 text-[clamp(36px,4.6vw,56px)] font-light leading-[1.05] tracking-[-0.035em]">Frequently asked questions</h2>
                <p className="mk-lead mt-4 max-w-[360px] !text-[17px]">Have a question that needs a human to answer? No problem.</p>
                <Link href="/contact" className="mt-5 inline-block text-[13px] font-semibold uppercase tracking-[0.1em] text-[var(--mk-ink)] no-underline hover:text-[var(--mk-muted)]">→ Talk to an expert</Link>
              </div>
            </div>
            <div className="flex min-w-0 flex-[1.3_1_460px] flex-col gap-3">
              {faqs.map((faq, i) => (
                <details key={faq.q} className="mk-faq rounded-lg border px-6" style={{ borderColor: "var(--mk-line)" }} open={i === 0}>
                  <summary className="flex min-h-16 items-center justify-between gap-4 py-3 text-[18px]">
                    {faq.q}
                    <ChevronDown className="mk-chev size-4 shrink-0 text-[var(--mk-muted)] transition-transform duration-200" aria-hidden />
                  </summary>
                  <p className="mb-5 text-[16px] leading-[1.6] text-[var(--mk-muted)]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ─────────────────────────────────────────────── */}
        <section className="text-center" style={{ padding: "clamp(64px,8vw,112px) 0", borderTop: "1px solid var(--mk-line)", background: "radial-gradient(60% 80% at 50% 100%,var(--mk-glow),var(--mk-surface) 70%)" }}>
          <div className="mk-wrap">
            <Reveal>
              <h2 className="mk-h2">Your next offer <span className="mk-grad-text">starts now.</span></h2>
              <p className="mk-lead mx-auto mt-5 max-w-[560px]">Free forever. 27+ features. 9 AI tools. No credit card — just you, the editor, and an AI mentor that never sleeps.</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href={ctaHref} className="mk-btn mk-btn-sun"><ArrowIcon />Create Free Account</Link>
                <Link href="/pricing" className="mk-btn mk-btn-ghost" style={{ padding: "16px 24px", height: "auto", fontSize: 16 }}>Start 7-day free trial</Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
