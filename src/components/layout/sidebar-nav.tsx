"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { ShieldCheck, Settings, Crown } from "@/components/icons";
import { PlanBadge } from "@/features/subscription/plan-badge";
import { cn } from "@/lib/utils";
import { LEARN_NAV_ITEMS, NAV_ITEMS, isLearnPath, type NavItem } from "./nav-items";

const ROW = "flex items-center gap-2.5 rounded-tab px-2.5 py-1.5 text-[13.5px] transition-colors duration-[140ms]";
const ACTIVE = "bg-hover font-medium text-ink";
const IDLE =
  "text-ink-2 hover:bg-hover hover:text-ink";

/** Shared sidebar nav — used by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const plan = session?.user?.plan ?? "free";

  const learnMode = isLearnPath(pathname);
  const isActive = (item: NavItem) => {
    const href = item.href.split("#")[0];
    return item.exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  };

  const groups: Record<string, NavItem[]> = {};
  for (const item of learnMode ? LEARN_NAV_ITEMS : NAV_ITEMS) {
    const g = item.group ?? "Main";
    (groups[g] ??= []).push(item);
  }

  return (
    <>
      <nav className="flex-1 overflow-y-auto p-2">
        {Object.entries(groups).map(([group, items], gi) => (
          <div key={group} className={gi > 0 ? "mt-3" : ""}>
            {gi > 0 && (
              <p className="mb-1 px-2.5 text-[11.5px] font-medium uppercase tracking-wider text-ink-4">
                {group}
              </p>
            )}
            <div className="space-y-0.5">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(ROW, isActive(item) ? (learnMode ? "bg-accent-wash font-medium text-accent" : ACTIVE) : IDLE)}
                >
                  <item.icon className="size-4" />
                  {item.title}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-line p-2">
        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-tab px-2.5 py-2 transition-colors hover:bg-hover"
        >
          <div className="flex items-center gap-2 text-[12.5px] text-ink-2">
            {plan === "plus" ? (
              <Crown className="size-3.5 text-ink" />
            ) : (
              <Settings className="size-3.5" />
            )}
            <span>Account</span>
          </div>
          <PlanBadge plan={plan} size="xs" />
        </Link>
        {plan === "free" && (
          <Link
            href="/pricing"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-tab bg-accent-wash px-2.5 py-2 text-[12.5px] font-medium text-ink shadow-[inset_0_0_0_1px_var(--accent-line)] transition-colors hover:bg-hover"
          >
            <Crown className="size-3.5" /> Upgrade plan
          </Link>
        )}
        {isAdmin && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className={cn(ROW, pathname.startsWith("/admin") ? ACTIVE : IDLE)}
          >
            <ShieldCheck className="size-4" /> Admin Panel
          </Link>
        )}
      </div>
    </>
  );
}
