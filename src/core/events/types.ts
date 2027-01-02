/**
 * Typed domain event definitions for cross-module communication.
 * Extend `DomainEventMap` as additional modules decouple via events.
 */

export interface SubmissionCompletedPayload {
  submissionId: string;
  userId: string;
  questionId: string;
  questionSlug: string;
  language: string;
  status: string;
  accepted: boolean;
  firstAccept: boolean;
  difficulty: "Easy" | "Medium" | "Hard";
  category?: string;
  tags: string[];
  contestSlug?: string | null;
  inContest?: boolean;
  passedCount?: number;
  totalCount?: number;
  runtimeMs: number;
}

export interface SubmissionAcceptedPayload extends SubmissionCompletedPayload {
  accepted: true;
  isDailyChallenge?: boolean;
}

export interface ChallengeCompletedPayload {
  userId: string;
  challengeId: string;
  challengeSlug?: string;
  verdict: "pass" | "fail";
  score: number;
  tech: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  accepted: boolean;
  firstAccept: boolean;
}

export interface ChallengeAcceptedPayload {
  userId: string;
  challengeId: string;
  challengeSlug: string;
  firstAccept: boolean;
  difficulty?: "Easy" | "Medium" | "Hard";
  tags?: string[];
}

export interface DomainEventMap {
  "submission.completed": SubmissionCompletedPayload;
  "submission.accepted": SubmissionAcceptedPayload;
  "challenge.completed": ChallengeCompletedPayload;
  "challenge.accepted": ChallengeAcceptedPayload;
}

export type DomainEventName = keyof DomainEventMap;

export type DomainEventHandler<K extends DomainEventName> = (
  payload: DomainEventMap[K],
) => Promise<void> | void;

export interface HandlerFailure {
  event: DomainEventName;
  handlerName: string;
  error: Error;
}

export interface EmitOptions {
  /**
   * Optional idempotency key (e.g. `submissionId`). If the same
   * `(event, eventId)` has already been processed successfully in this
   * process, subsequent emits are skipped to prevent duplicate side-effects.
   */
  eventId?: string;
}

export interface EmitResult {
  event: DomainEventName;
  totalHandlers: number;
  succeeded: number;
  failures: HandlerFailure[];
  /** True when the emit was skipped because `eventId` was already processed. */
  deduplicated?: boolean;
}

/**
 * Optional durable outbox port for environments that persist/retry failed or
 * deferred domain events (e.g. Redis queue or Postgres outbox table).
 */
export interface EventOutboxPort {
  enqueue<K extends DomainEventName>(
    event: K,
    payload: DomainEventMap[K],
    reason: string,
  ): Promise<void>;
}
