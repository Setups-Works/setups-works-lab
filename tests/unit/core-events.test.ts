import { DomainEventBus, type EventOutboxPort, type SubmissionAcceptedPayload } from "@/core/events";

const samplePayload: SubmissionAcceptedPayload = {
  submissionId: "sub-1",
  userId: "user-1",
  questionId: "q-1",
  questionSlug: "two-sum",
  language: "typescript",
  status: "Accepted",
  accepted: true,
  firstAccept: true,
  difficulty: "Easy",
  tags: ["array", "hash-table"],
  contestSlug: null,
  runtimeMs: 42,
  isDailyChallenge: false,
};

describe("DomainEventBus", () => {
  let bus: DomainEventBus;

  beforeEach(() => {
    bus = new DomainEventBus();
  });

  it("returns zero counts when no handlers are registered", async () => {
    const res = await bus.emit("submission.accepted", samplePayload);
    expect(res).toEqual({
      event: "submission.accepted",
      totalHandlers: 0,
      succeeded: 0,
      failures: [],
    });
  });

  it("invokes all subscribed handlers and reports success counts", async () => {
    const calls: string[] = [];
    bus.on("submission.accepted", "gamification", (p) => {
      calls.push(`gamification:${p.submissionId}`);
    });
    bus.on("submission.accepted", "lms", async (p) => {
      calls.push(`lms:${p.questionSlug}`);
    });

    const res = await bus.emit("submission.accepted", samplePayload);
    expect(res.totalHandlers).toBe(2);
    expect(res.succeeded).toBe(2);
    expect(res.failures).toHaveLength(0);
    expect(calls).toEqual(["gamification:sub-1", "lms:two-sum"]);
  });

  it("isolates failing handlers so other subscribers still run", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const calls: string[] = [];

    bus.on("submission.accepted", "broken-handler", () => {
      throw new Error("DB timeout");
    });
    bus.on("submission.accepted", "contests", () => {
      calls.push("contests-ok");
    });

    const res = await bus.emit("submission.accepted", samplePayload);
    expect(res.totalHandlers).toBe(2);
    expect(res.succeeded).toBe(1);
    expect(res.failures).toHaveLength(1);
    expect(res.failures[0].handlerName).toBe("broken-handler");
    expect(res.failures[0].error.message).toBe("DB timeout");
    expect(calls).toEqual(["contests-ok"]);

    errSpy.mockRestore();
  });

  it("forwards failed events to the configured outbox", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const enqueued: Array<{ event: string; reason: string }> = [];
    const outbox: EventOutboxPort = {
      async enqueue(event, _payload, reason) {
        enqueued.push({ event, reason });
      },
    };
    bus.setOutbox(outbox);

    bus.on("submission.accepted", "lms-sync", () => {
      throw new Error("Transient error");
    });

    await bus.emit("submission.accepted", samplePayload);
    expect(enqueued).toEqual([
      {
        event: "submission.accepted",
        reason: "failed_handlers:lms-sync",
      },
    ]);

    errSpy.mockRestore();
  });

  it("supports unsubscribing individual handlers and clearing all handlers", async () => {
    const calls: string[] = [];
    const unsub = bus.on("challenge.accepted", "badge", () => {
      calls.push("badge");
    });

    unsub();
    const res1 = await bus.emit("challenge.accepted", {
      userId: "u1",
      challengeId: "c1",
      challengeSlug: "modal",
      firstAccept: true,
    });
    expect(res1.totalHandlers).toBe(0);
    expect(calls).toEqual([]);

    bus.on("challenge.accepted", "badge", () => {
      calls.push("badge2");
    });
    bus.clear();
    const res2 = await bus.emit("challenge.accepted", {
      userId: "u1",
      challengeId: "c1",
      challengeSlug: "modal",
      firstAccept: true,
    });
    expect(res2.totalHandlers).toBe(0);
    expect(calls).toEqual([]);
  });
});
