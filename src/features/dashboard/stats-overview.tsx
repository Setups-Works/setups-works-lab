import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import {
  Award,
  CheckCircle2,
  Flame,
  Globe,
  MapPin,
  Medal,
  Paintbrush,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge, type Tint } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/services/stats";
import { ActivityHeatmap } from "./heatmap";

const TIER_TINTS: Record<string, Tint> = {
  bronze: "amber",
  silver: "slate",
  gold: "amber",
};

/** Small SVG progress ring showing level completion */
function LevelRing({ level, percent }: { level: number; percent: number }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * Math.min(Math.max(percent, 0), 100) / 100;

  return (
    <div className="relative size-19 shrink-0">
      <svg viewBox="0 0 76 76" className="size-full -rotate-90">
        <circle cx="38" cy="38" r={radius} fill="none" strokeWidth="6" className="stroke-sunken" />
        <circle
          cx="38" cy="38" r={radius} fill="none" strokeWidth="6" strokeLinecap="round"
          className="stroke-data"
          strokeDasharray={`${dash} ${circumference - dash}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] font-medium uppercase tracking-wide text-ink-3">Lvl</span>
        <span className="font-mono text-xl font-semibold leading-none tabular-nums text-ink">{level}</span>
      </div>
    </div>
  );
}

export function StatsOverview({
  data,
  isOwner,
}: {
  data: DashboardData;
  isOwner: boolean;
}) {
  const initials = data.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const solvedPercent =
    data.totalQuestions.total > 0
      ? Math.round((data.solved.total / data.totalQuestions.total) * 100)
      : 0;
  const levelPercent = Math.round(
    (data.xpIntoLevel / Math.max(data.xpForNextLevel, 1)) * 100,
  );

  const difficultySegments = [
    { label: "Easy", solved: data.solved.easy, total: data.totalQuestions.easy, bar: "bg-easy", text: "text-easy" },
    { label: "Medium", solved: data.solved.medium, total: data.totalQuestions.medium, bar: "bg-medium", text: "text-medium" },
    { label: "Hard", solved: data.solved.hard, total: data.totalQuestions.hard, bar: "bg-hard", text: "text-hard" },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* ── identity + level ─────────────────────────────────────── */}
      <Card className="py-0">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Avatar className="size-14 shrink-0 border border-line-2 sm:size-16">
              <AvatarImage src={data.image ?? undefined} alt={data.name} />
              <AvatarFallback className="bg-side text-lg font-semibold text-ink">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h2 className="truncate font-display text-[17px] font-semibold tracking-[-0.015em] text-ink sm:text-[19px]">
                {data.name}
              </h2>
              <p className="truncate font-mono text-[13px] text-ink-3">
                @{data.username}
              </p>
              {data.bio && (
                <p className="mt-1 line-clamp-1 text-[13.5px] text-ink-2">
                  {data.bio}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-3">
                {data.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" /> {data.location}
                  </span>
                )}
                {data.website && (
                  <a href={data.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-ink">
                    <Globe className="size-3" /> Website
                  </a>
                )}
                <span>Joined {format(new Date(data.joinedAt), "MMM yyyy")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <LevelRing level={data.level} percent={levelPercent} />
            <div className="space-y-1">
              <p className="font-mono text-[13.5px] font-medium tabular-nums text-ink">
                {data.xpIntoLevel}
                <span className="text-ink-3"> / {data.xpForNextLevel} XP</span>
              </p>
              <p className="text-[12px] text-ink-3">to level {data.level + 1}</p>
              <Badge tint="slate" className="font-mono tabular-nums">
                <Trophy className="size-3" /> Rank #{data.rank}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── key stats ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        <StatCard
          icon={CheckCircle2}
          tone="text-success bg-side"
          label="Solved"
          value={String(data.solved.total)}
          sub={`${solvedPercent}% of ${data.totalQuestions.total}`}
        />
        <StatCard
          icon={Target}
          tone="text-data bg-side"
          label="Success rate"
          value={data.successRate !== null ? `${data.successRate}%` : "—"}
          sub={`${data.attempted} attempted`}
        />
        <StatCard
          icon={Flame}
          tone="text-warning bg-side"
          label="Streak"
          value={`${data.streak.current}d`}
          sub={`best ${data.streak.longest}d`}
        />
        <StatCard
          icon={Paintbrush}
          tone="text-ink-2 bg-side"
          label="Frontend"
          value={String(data.frontendCompleted)}
          sub="challenges done"
        />
      </div>

      {/* ── difficulty breakdown ─────────────────────────────────── */}
      <Card className="py-0">
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <Medal className="size-4 text-ink-3" /> Difficulty breakdown
            </h2>
            <span className="font-mono text-[12.5px] tabular-nums text-ink-3">
              {data.solved.total}/{data.totalQuestions.total} solved
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {difficultySegments.map((segment) => {
              const percent = segment.total > 0 ? Math.round((segment.solved / segment.total) * 100) : 0;
              return (
                <div key={segment.label}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className={cn("text-[12.5px] font-medium", segment.text)}>
                      {segment.label}
                    </span>
                    <span className="font-mono text-[12.5px] tabular-nums text-ink-3">
                      {segment.solved}/{segment.total}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-pill bg-sunken">
                    <div
                      className={cn("h-full rounded-pill transition-all", segment.bar)}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ── activity ─────────────────────────────────────────────── */}
      <Card className="py-0">
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <TrendingUp className="size-4 text-ink-3" /> Activity
            </h2>
            <div className="flex items-center gap-3 text-[12.5px] text-ink-3">
              <span className="flex items-center gap-1 font-mono tabular-nums">
                <Flame className="size-3.5 text-warning" /> {data.streak.current}-day streak
              </span>
              <span className="flex items-center gap-1 font-mono tabular-nums">
                <Zap className="size-3.5 text-data" /> {data.xp} XP total
              </span>
            </div>
          </div>
          <ActivityHeatmap days={data.heatmap} />
          {data.progress.length > 0 && (
            <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              {data.progress.map((entry) => (
                <Link
                  key={entry.track}
                  href={`/roadmaps/${entry.track}`}
                  className="group"
                >
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className="font-medium capitalize text-ink group-hover:text-accent">
                      {entry.track === "dsa" ? "DSA Roadmap" : "Frontend Roadmap"}
                    </span>
                    <span className="font-mono tabular-nums text-ink-3">{entry.percent}%</span>
                  </div>
                  <Progress value={entry.percent} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── badges + recent submissions ──────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="py-0">
          <CardContent className="p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-ink">
              <Award className="size-4 text-ink-3" /> Badges
              <span className="ml-auto font-mono text-[12.5px] font-normal tabular-nums text-ink-3">
                {data.badges.length} earned
              </span>
            </h2>
            {data.badges.length === 0 ? (
              <EmptyState title="No badges yet — solve problems to earn them." className="py-8" />
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.badges.map((badge) => (
                  <Tooltip key={badge.key}>
                    <TooltipTrigger asChild>
                      <span>
                        <Badge
                          tint={TIER_TINTS[badge.tier] ?? "amber"}
                          className="cursor-default px-2.5 py-1 text-[12px]"
                        >
                          <Award className="size-3.5" />
                          {badge.name}
                        </Badge>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="text-xs">
                      {badge.description}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="py-0">
          <CardContent className="p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-ink">
              <Zap className="size-4 text-ink-3" /> Recent submissions
            </h2>
            {data.recentSubmissions.length === 0 ? (
              <EmptyState
                title={isOwner ? "No submissions yet. Start solving." : "No submissions yet."}
                className="py-8"
              />
            ) : (
              <ul className="-mx-2 space-y-0.5">
                {data.recentSubmissions.map((submission) => (
                  <li key={submission.id}>
                    <Link
                      href={`/problems/${submission.slug}`}
                      className="flex items-center gap-2.5 rounded-tab px-2 py-2 text-[13.5px] transition-colors hover:bg-hover"
                    >
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          submission.status === "Accepted" ? "bg-success" : "bg-critical",
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate font-medium text-ink">
                        {submission.title}
                      </span>
                      {submission.language && (
                        <Badge variant="outline" className="hidden text-[11px] sm:inline-flex">
                          {submission.language}
                        </Badge>
                      )}
                      <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink-3">
                        {formatDistanceToNow(new Date(submission.createdAt), { addSuffix: true })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="py-0 transition-colors duration-[140ms] hover:bg-hover">
      <CardContent className="p-4 sm:p-5">
        <div className={cn("mb-3 flex size-9 items-center justify-center rounded-tile shadow-[inset_0_0_0_1px_var(--line)]", tone)}>
          <Icon className="size-4.5" />
        </div>
        <p className="font-display text-[26px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-ink">{value}</p>
        <p className="mt-1.5 text-[12.5px] font-medium text-ink-3">
          {label} <span className="font-normal">· {sub}</span>
        </p>
      </CardContent>
    </Card>
  );
}
