import { domainEvents, type DomainEventBus } from "@/core/events";
import { getPostHogServer } from "@/core/observability";
import { lmsEnabled } from "@/modules/lms/client";
import { completeProblemLessons } from "@/modules/lms";
import { recordDailyActivity } from "@/services/gamification";

/**
 * Register cross-domain event handlers for DSA and Frontend challenge
 * submissions. Safe to call repeatedly — `DomainEventBus.on()` replaces
 * handlers by `handlerName` so HMR or multi-route imports never stack
 * duplicate listeners.
 */
export function registerSubmissionEventHandlers(
  bus: DomainEventBus = domainEvents,
): void {
  // ── DSA submission.completed ───────────────────────────────────────────────
  bus.on(
    "submission.completed",
    "gamification:dsa-daily-activity",
    async (payload) => {
      await recordDailyActivity(payload.userId, payload.accepted);
    },
  );

  bus.on("submission.completed", "analytics:code-submitted", (payload) => {
    const posthog = getPostHogServer();
    posthog?.capture({
      distinctId: payload.userId,
      event: "code_submitted",
      properties: {
        status: payload.status,
        language: payload.language,
        difficulty: payload.difficulty,
        category: payload.category,
        first_accept: payload.firstAccept,
        in_contest: Boolean(payload.inContest),
        passed_count: payload.passedCount,
        total_count: payload.totalCount,
        runtime_ms: payload.runtimeMs,
      },
    });
  });

  // ── DSA submission.accepted ────────────────────────────────────────────────
  bus.on(
    "submission.accepted",
    "lms:complete-problem-lessons",
    async (payload) => {
      if (!lmsEnabled()) return;
      await completeProblemLessons(payload.userId, payload.questionSlug);
    },
  );

  // ── Frontend challenge.completed ───────────────────────────────────────────
  bus.on(
    "challenge.completed",
    "gamification:frontend-daily-activity",
    async (payload) => {
      await recordDailyActivity(payload.userId, payload.accepted);
    },
  );

  bus.on(
    "challenge.completed",
    "analytics:challenge-submitted",
    (payload) => {
      const posthog = getPostHogServer();
      posthog?.capture({
        distinctId: payload.userId,
        event: "challenge_submitted",
        properties: {
          verdict: payload.verdict,
          score: payload.score,
          tech: payload.tech,
          difficulty: payload.difficulty,
          first_accept: payload.firstAccept,
        },
      });
    },
  );
}
