"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { lmsEnabled } from "@/lib/lms/flag";
import { isLearnPath } from "./nav-items";

const MODES = [
  { id: "practice", label: "Practice", href: "/dashboard" },
  { id: "learn", label: "Learn", href: "/learn" },
] as const;

/**
 * Practice ⇄ Learn switch. The mode is derived from the URL (`/learn*` is
 * Learn), so there is no hidden state and deep links always land in the right
 * sidebar. Renders nothing while the LMS flag is off.
 */
export function ModeSwitch({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  if (!lmsEnabled()) return null;
  const current = isLearnPath(pathname) ? "learn" : "practice";

  return (
    <div role="tablist" aria-label="Mode" className={cn("items-center rounded-ctl bg-sunken p-[3px]", className)}>
      {MODES.map((mode) => {
        const active = mode.id === current;
        return (
          <Link
            key={mode.id}
            href={mode.href}
            role="tab"
            aria-selected={active}
            onClick={onNavigate}
            className={cn(
              "flex-1 rounded-tab px-3 py-1 text-center text-[12.5px] transition-colors duration-[140ms]",
              active
                ? "bg-raised font-medium text-ink shadow-[0_0_0_1px_var(--line)]"
                : "text-ink-3 hover:text-ink",
            )}
          >
            {mode.label}
          </Link>
        );
      })}
    </div>
  );
}
