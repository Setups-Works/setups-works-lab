import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { ArrowRight, Code2, Flame, GraduationCap, RefreshCw, Sparkles } from "@/components/icons";
import { getSession } from "@/lib/session";
import { getDashboardData } from "@/services/stats";
import { getDailyChallenge } from "@/services/contests";
import { StatsOverview } from "@/features/dashboard/stats-overview";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { XP_DAILY_CHALLENGE_BONUS } from "@/lib/constants";
import { lmsEnabled } from "@/lib/lms/flag";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");

  const firstName = (session.user.name ?? "there").split(" ")[0];

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8">
      {/* greeting — renders immediately from JWT, no DB needed */}
      <PageHeader
        eyebrow={format(new Date(), "EEEE, d MMMM yyyy")}
        title={
          <>
            Welcome back, <span className="text-accent">{firstName}</span>
          </>
        }
        description="Keep the streak alive."
        actions={
          <>
            {lmsEnabled() && (
              <Button asChild variant="outline" size="sm">
                <Link href="/learn">
                  <GraduationCap className="size-4" /> Go learn
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/generate">
                <Sparkles className="size-4" /> Generate
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/problems">
                <Code2 className="size-4" /> Solve problems
              </Link>
            </Button>
          </>
        }
      />

      {/* heavy data streams in — page shell is already visible */}
      <Suspense fallback={<DashboardDataSkeleton />}>
        <DashboardData userId={session.user.id} />
      </Suspense>
    </div>
  );
}

async function DashboardData({ userId }: { userId: string }) {
  let data, daily;
  try {
    [data, daily] = await Promise.all([
      getDashboardData(userId),
      getDailyChallenge().catch(() => null),
    ]);
  } catch {
    [data, daily] = [null, null];
  }

  // redirect() can't be called inside a Suspense streaming boundary after
  // the page shell has already been flushed — show a recoverable error instead
  if (!data) {
    return (
      <EmptyState
        className="rounded-card bg-raised py-16 shadow-[inset_0_0_0_1px_var(--line)]"
        title={
          <span className="flex flex-col items-center gap-2">
            <RefreshCw className="size-6 text-ink-4" />
            <span>Failed to load dashboard data.</span>
          </span>
        }
        action={
          <Button asChild variant="outline" size="sm">
            <a href="/dashboard">Refresh</a>
          </Button>
        }
      />
    );
  }

  return (
    <>
      {daily && (
        <Link href={`/problems/${daily.slug}`} className="group mb-5 block sm:mb-6">
          <div className="flex flex-wrap items-center gap-3 rounded-card bg-raised px-4 py-3 shadow-[inset_0_0_0_1px_var(--line)] transition-colors group-hover:bg-hover">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-tile bg-ink text-paper">
              <Flame className="size-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium uppercase tracking-wide text-ink-3">
                Daily challenge · +{XP_DAILY_CHALLENGE_BONUS} bonus XP
              </p>
              <p className="truncate text-[14px] font-medium text-ink">{daily.title}</p>
            </div>
            <DifficultyBadge difficulty={daily.difficulty} />
            <ArrowRight className="size-4 shrink-0 text-ink-2 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
          </div>
        </Link>
      )}

      <StatsOverview data={data} isOwner />
    </>
  );
}

function DashboardDataSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-16 rounded-card" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-52 rounded-card" />
        <Skeleton className="h-52 rounded-card" />
      </div>
    </div>
  );
}
