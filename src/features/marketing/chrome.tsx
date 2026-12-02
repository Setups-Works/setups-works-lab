"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaLinkedin, FaInstagram } from "react-icons/fa6";
import { Menu, X } from "@/components/icons";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ArrowIcon } from "@/components/shared/reactbits-kit";
import { useSession } from "@/lib/auth-client";
import { lmsEnabled } from "@/lib/lms/flag";
import { APP_NAME, APP_VERSION } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Marketing chrome (design.md §5): utility bar → sticky nav → page → footer.
 * Shared by the landing page, PublicHeader/SiteFooter and the standalone
 * marketing views so every public page looks identical. `.mk-chrome` also opts
 * the page into the marketing typeface (see globals.css).
 */

/** Page wrapper classes for standalone marketing views. */
export const pageCls = "bg-[var(--mk-surface)] text-[var(--mk-ink)]";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/Setups-Works/setups-works-lab", Icon: null },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/codeforge-ai/", Icon: FaLinkedin },
  { label: "Instagram", href: "https://www.instagram.com/codeforgeai.io/", Icon: FaInstagram },
] as const;

/** Anchors resolve against the home page since the header ships on subpages. */
function navItems(): readonly (readonly [string, string])[] {
  return [
    ["Features", "/#features"],
    ["AI Suite", "/#ai"],
    ...(lmsEnabled() ? ([["Courses", "/courses"]] as const) : []),
    ["Problems", "/problems"],
    ["Pricing", "/pricing"],
    ["Docs", "/help"],
    ["Blog", "/blog"],
  ];
}

const FOOTER_COLS = [
  { heading: "Platform", links: [{ label: "Problems", href: "/problems" }, { label: "Challenges", href: "/challenges" }, { label: "Contests", href: "/contests" }, { label: "Roadmaps", href: "/roadmaps" }, { label: "Leaderboard", href: "/leaderboard" }] },
  { heading: "AI Tools", links: [{ label: "Learning Coach", href: "/ai-tools" }, { label: "Pair Programmer", href: "/ai-tools" }, { label: "Study Planner", href: "/ai-tools" }, { label: "Resume Analyzer", href: "/ai-tools" }] },
  { heading: "Community", links: [{ label: "Forum", href: "/forum" }, { label: "Discussions", href: "/discuss" }, { label: "Notes", href: "/notes" }, { label: "Company Prep", href: "/companies" }] },
  { heading: "Company", links: [{ label: "About", href: "/about" }, { label: "Blog", href: "/blog" }, { label: "Careers", href: "/careers" }, { label: "Contact", href: "/contact" }, { label: "Docs", href: "/help" }, { label: "Verify certificate", href: "/verify" }] },
  { heading: "Legal", links: [{ label: "Terms", href: "/terms" }, { label: "Privacy", href: "/privacy" }, { label: "Changelog", href: "/changelog" }, { label: "Status", href: "/status" }, { label: "Design", href: "/design-guidelines" }, { label: "Feedback", href: "/feedback" }] },
];

/** Inline mark — matches the footer social icons. */
function GithubIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.34 1.12 2.91.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.36 9.36 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.04 10.04 0 0 0 22 12.25C22 6.58 17.52 2 12 2" /></svg>;
}

/** Reads auth on the client when the page didn't pass `signedIn`. */
function useSignedIn(prop?: boolean) {
  const { data } = useSession();
  return prop ?? !!data?.user;
}

function UtilityLogin({ signedIn }: { signedIn?: boolean }) {
  const s = useSignedIn(signedIn);
  return (
    <Link href={s ? "/dashboard" : "/login"} className="text-white no-underline hover:opacity-80">
      {s ? "Dashboard" : "Log in"}
    </Link>
  );
}

export function MarketingHeader({ signedIn, promo }: { signedIn?: boolean; promo?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const signed = useSignedIn(signedIn);
  const nav = navItems();

  const utility = [
    ["Home", "/"],
    ["Docs ↗", "/help"],
    ["Changelog", "/changelog"],
  ] as const;

  return (
    <div className="mk-chrome">
      {/* utility bar */}
      <div className="mk-hide-sm text-[13px]" style={{ background: "var(--mk-bar)", color: "var(--mk-bar-ink)" }}>
        <div className="mk-wrap flex h-[34px] items-center justify-between">
          <div className="flex gap-7">
            {utility.map(([label, href]) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn("py-2 no-underline", active ? "border-b-2 border-white text-white" : "text-[#c9cdd4] hover:text-white")}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          <UtilityLogin signedIn={signedIn} />
        </div>
      </div>

      {/* main nav */}
      <header className="sticky top-0 z-40 border-b backdrop-blur-[10px]" style={{ background: "var(--mk-header-bg)", borderColor: "var(--mk-line)" }}>
        <div className="mk-wrap flex min-h-16 items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <Logo />
            <nav aria-label="Primary" className="hidden items-center gap-7 whitespace-nowrap text-[15px] lg:flex">
              {nav.map(([label, href]) => (
                <Link key={label} href={href} className="text-[var(--mk-ink)] no-underline transition-colors hover:text-[var(--mk-muted)]">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {!signed && (
              <Link href="/login" className="mk-btn mk-btn-ghost mk-hide-sm">
                Sign in
              </Link>
            )}
            <Link href={signed ? "/dashboard" : "/register"} className="mk-btn mk-btn-dark">
              <ArrowIcon className="size-3.5" />
              {signed ? "Dashboard" : "Get Started"}
            </Link>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded text-[var(--mk-ink)] lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile" className="border-t lg:hidden" style={{ borderColor: "var(--mk-line)", background: "var(--mk-surface)" }}>
            <div className="mk-wrap flex flex-col py-2">
              {nav.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="border-b py-3.5 text-[16px] text-[var(--mk-ink)] no-underline"
                  style={{ borderColor: "var(--mk-line-soft)" }}
                >
                  {label}
                </Link>
              ))}
              {!signed && (
                <Link href="/login" onClick={() => setOpen(false)} className="py-3.5 text-[16px] text-[var(--mk-ink)] no-underline">
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>
      {promo}
    </div>
  );
}

export function MarketingFooter() {
  return (
    <footer className="mk-chrome" style={{ borderTop: "1px solid var(--mk-line)", background: "var(--mk-surface)", color: "var(--mk-ink)" }}>
      <div className="mk-wrap flex flex-wrap">
        <div className="min-w-[240px] flex-[1.4_1_260px] py-10 pr-6">
          <Logo />
          <p className="mt-4 max-w-[280px] text-[15px] leading-relaxed text-[var(--mk-muted)]">
            {APP_NAME} is the AI-powered coding-interview platform for mastering data structures, algorithms and frontend engineering — built by Setups Works.
          </p>
          <div className="mt-6 flex items-center gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded text-[var(--mk-ink-2)] transition-colors hover:text-[var(--mk-ink)]"
                style={{ background: "var(--mk-surface-3)" }}
              >
                {Icon ? <Icon className="size-4" /> : <GithubIcon className="size-4" />}
              </a>
            ))}
          </div>
        </div>
        {FOOTER_COLS.map((col) => (
          <nav key={col.heading} aria-label={col.heading} className="min-w-[150px] flex-[1_1_150px] px-6 py-10 md:border-l" style={{ borderColor: "var(--mk-line)" }}>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--mk-slate)]">{col.heading}</h3>
            <ul className="mt-1">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="mt-4 block text-[15px] text-[var(--mk-ink-2)] no-underline transition-colors hover:text-[var(--mk-ink)]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div style={{ borderTop: "1px solid var(--mk-line)" }}>
        <div className="mk-wrap flex flex-wrap items-center justify-between gap-3 py-5">
          <div className="flex flex-wrap gap-2.5 text-[13px]">
            <Link href="/status" className="mk-chip no-underline" style={{ padding: "7px 12px", fontWeight: 500 }}>● Status</Link>
            <a href="https://github.com/Setups-Works/setups-works-lab" target="_blank" rel="noopener noreferrer" className="mk-chip no-underline" style={{ padding: "7px 12px", fontWeight: 500 }}>Open on GitHub</a>
            <span className="mk-chip font-mono" style={{ padding: "7px 12px", fontWeight: 500 }}>v{APP_VERSION}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[var(--mk-muted)]">
            <span>© {new Date().getFullYear()} {APP_NAME}</span>
            <span className="inline-flex items-center gap-2">
              from
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/white.png" alt="Setups Works" className="hidden h-5 w-auto dark:inline-block" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/black.png" alt="Setups Works" className="inline-block h-5 w-auto dark:hidden" />
            </span>
            <Link href="/privacy" className="text-[var(--mk-muted)] hover:text-[var(--mk-ink)]">Privacy Policy</Link>
            <Link href="/terms" className="text-[var(--mk-muted)] hover:text-[var(--mk-ink)]">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
