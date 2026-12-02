"use client";

/**
 * Shared marketing building blocks (design.md): editorial-light headings,
 * stacked-square eyebrows, hairline structure and one warm "sun" accent.
 * Used by the landing page and every public page so the whole site reads as
 * one system. Styling lives in globals.css (`.mk-*`) and adapts to dark mode
 * through the --mk-* tokens.
 */

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export const RB_ACCENT = "#FFAA00";
export const RB_ACCENT_L = "#FFD400";

/** True once we know the browser can create a WebGL context. */
export function useWebGL(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}

/** Soft warm glow + faint diagonal stripes behind page headers. Absolutely
 *  positioned; drop it as the first child of a `relative` container. CSS-only,
 *  so it costs nothing at runtime. */
export function PageAura({ className, height = 460 }: { className?: string; height?: number }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 overflow-hidden", className)} style={{ height }}>
      <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,var(--mk-glow),transparent)]" />
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.12]"
        style={{
          backgroundImage: "repeating-linear-gradient(135deg, rgba(255,196,0,0.10) 0 24px, transparent 24px 48px)",
          maskImage: "linear-gradient(180deg, #000, transparent 85%)",
          WebkitMaskImage: "linear-gradient(180deg, #000, transparent 85%)",
        }}
      />
    </div>
  );
}

/** Scroll-in: fade + 12px rise, 400ms ease-out (stagger via `delay`). */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Eyebrow: two stacked squares + uppercase tracking label. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("mk-eb", className)}>
      <span aria-hidden className="mk-eb-mark" />
      {children}
    </span>
  );
}

/** Arrow glyph that leads every CTA. */
export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className={cn("shrink-0", className)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Eyebrow + H2 (+ optional lead), centered by default. */
export function SectionHead({
  eyebrow,
  title,
  sub,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  const left = align === "left";
  return (
    <Reveal className={cn(left ? "text-left" : "text-center", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={cn("mk-h2", left && "mk-h2-left")}>{title}</h2>
      {sub && <p className={cn("mk-lead mt-5", !left && "mx-auto max-w-[640px]", left && "max-w-[560px]")}>{sub}</p>}
    </Reveal>
  );
}

/** A page hero: eyebrow, light display title (optional gradient phrase),
 *  lead paragraph and a slot for CTAs. */
export function PageHero({
  eyebrow,
  title,
  highlight,
  subtitle,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  /** A phrase inside `title` to render with the sun gradient. */
  highlight?: string;
  subtitle?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  let heading: ReactNode = title;
  if (highlight && title.includes(highlight)) {
    const [before, after] = title.split(highlight);
    heading = (
      <>
        {before}
        <span className="mk-grad-text">{highlight}</span>
        {after}
      </>
    );
  }
  return (
    <section className={cn("relative overflow-hidden", className)}>
      <PageAura />
      <div className="relative mx-auto flex max-w-[900px] flex-col items-center px-6 pb-4 pt-14 text-center sm:pt-20">
        {eyebrow && (
          <Reveal>
            <Eyebrow>{eyebrow}</Eyebrow>
          </Reveal>
        )}
        <Reveal delay={0.06}>
          <h1 className="mt-5 text-balance text-[clamp(36px,5vw,64px)] text-[var(--mk-ink)]">{heading}</h1>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.12}>
            <p className="mk-lead mx-auto mt-5 max-w-[640px] text-pretty">{subtitle}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.18} className="mt-8">{children}</Reveal>}
      </div>
    </section>
  );
}
