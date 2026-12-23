const mockRecordDailyActivity = jest.fn(async (..._args: unknown[]) => {
  void _args;
});
const mockCompleteProblemLessons = jest.fn(async (..._args: unknown[]) => {
  void _args;
});
const mockCapture = jest.fn();
const mockLmsEnabled = jest.fn(() => true);

jest.mock("@/services/gamification", () => ({
  recordDailyActivity: (...args: unknown[]) => mockRecordDailyActivity(...args),
}));

jest.mock("@/modules/lms", () => ({
  completeProblemLessons: (...args: unknown[]) =>
    mockCompleteProblemLessons(...args),
}));

jest.mock("@/modules/lms/client", () => ({
  lmsEnabled: () => mockLmsEnabled(),
}));

jest.mock("@/core/observability", () => ({
  getPostHogServer: () => ({ capture: mockCapture }),
}));

import { DomainEventBus, type EventOutboxPort } from "@/core/events";
import { registerSubmissionEventHandlers } from "@/modules/events";

describe("submission domain event integration", () => {
  let bus: DomainEventBus;

  beforeEach(() => {
    jest.clearAllMocks();
    mockLmsEnabled.mockReturnValue(true);
    bus = new DomainEventBus();
  });

  const baseDsaPayload = {
    submissionId: "sub-101",
    userId: "user-1",
    questionId: "q-1",
    questionSlug: "two-sum",
    language: "typescript",
    status: "Accepted",
    accepted: true,
    firstAccept: true,
    difficulty: "Easy" as const,
    category: "Arrays",
    tags: ["array", "hash-table"],
    contestSlug: "weekly-1",
    inContest: true,
    passedCount: 10,
    totalCount: 10,
    runtimeMs: 35,
  };

  it("registers handlers idempotently so repeated calls do not duplicate side-effects", async () => {
    registerSubmissionEventHandlers(bus);
    registerSubmissionEventHandlers(bus);
    registerSubmissionEventHandlers(bus);

    const res = await bus.emit("submission.completed", baseDsaPayload, {
      eventId: baseDsaPayload.submissionId,
    });
    expect(res.totalHandlers).toBe(2);
    expect(res.succeeded).toBe(2);
    expect(mockRecordDailyActivity).toHaveBeenCalledTimes(1);
    expect(mockRecordDailyActivity).toHaveBeenCalledWith("user-1", true);
    expect(mockCapture).toHaveBeenCalledTimes(1);
    expect(mockCapture).toHaveBeenCalledWith({
      distinctId: "user-1",
      event: "code_submitted",
      properties: {
        status: "Accepted",
        language: "typescript",
        difficulty: "Easy",
        category: "Arrays",
        first_accept: true,
        in_contest: true,
        passed_count: 10,
        total_count: 10,
        runtime_ms: 35,
      },
    });
  });

  it("completes LMS problem lessons on submission.accepted only when LMS is enabled", async () => {
    registerSubmissionEventHandlers(bus);

    mockLmsEnabled.mockReturnValue(false);
    await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-off" },
    );
    expect(mockCompleteProblemLessons).not.toHaveBeenCalled();

    mockLmsEnabled.mockReturnValue(true);
    await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-on" },
    );
    expect(mockCompleteProblemLessons).toHaveBeenCalledTimes(1);
    expect(mockCompleteProblemLessons).toHaveBeenCalledWith("user-1", "two-sum");
  });

  it("deduplicates repeated emits with the same eventId after full success", async () => {
    registerSubmissionEventHandlers(bus);

    const first = await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-dup" },
    );
    const second = await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-dup" },
    );

    expect(first.succeeded).toBe(1);
    expect(second.deduplicated).toBe(true);
    expect(mockCompleteProblemLessons).toHaveBeenCalledTimes(1);
  });

  it("keeps failed eventId retryable and forwards failures to outbox", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const enqueued: string[] = [];
    const outbox: EventOutboxPort = {
      async enqueue(event, _payload, reason) {
        enqueued.push(`${event}:${reason}`);
      },
    };
    bus.setOutbox(outbox);
    registerSubmissionEventHandlers(bus);

    mockCompleteProblemLessons.mockRejectedValueOnce(new Error("Supabase blip"));
    const attempt1 = await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-retry" },
    );
    expect(attempt1.failures).toHaveLength(1);
    expect(attempt1.failures[0].handlerName).toBe("lms:complete-problem-lessons");
    expect(enqueued).toEqual([
      "submission.accepted:failed_handlers:lms:complete-problem-lessons",
    ]);

    const attempt2 = await bus.emit(
      "submission.accepted",
      { ...baseDsaPayload, accepted: true },
      { eventId: "sub-retry" },
    );
    expect(attempt2.deduplicated).toBeUndefined();
    expect(attempt2.succeeded).toBe(1);
    expect(mockCompleteProblemLessons).toHaveBeenCalledTimes(2);

    errSpy.mockRestore();
  });

  it("handles challenge.completed for daily activity and analytics", async () => {
    registerSubmissionEventHandlers(bus);

    const res = await bus.emit("challenge.completed", {
      userId: "user-2",
      challengeId: "ch-1",
      verdict: "pass",
      score: 92,
      tech: "react",
      difficulty: "Medium",
      tags: ["hooks"],
      accepted: true,
      firstAccept: true,
    });
    expect(res.succeeded).toBe(2);
    expect(mockRecordDailyActivity).toHaveBeenCalledWith("user-2", true);
    expect(mockCapture).toHaveBeenCalledWith({
      distinctId: "user-2",
      event: "challenge_submitted",
      properties: {
        verdict: "pass",
        score: 92,
        tech: "react",
        difficulty: "Medium",
        first_accept: true,
      },
    });
  });
});
