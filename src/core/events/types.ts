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
  tags: string[];
  contestSlug?: string | null;
  runtimeMs: number;
}

export interface SubmissionAcceptedPayload extends SubmissionCompletedPayload {
  accepted: true;
  isDailyChallenge?: boolean;
}

export interface ChallengeAcceptedPayload {
  userId: string;
  challengeId: string;
  challengeSlug: string;
  firstAccept: boolean;
}

export interface DomainEventMap {
  "submission.completed": SubmissionCompletedPayload;
  "submission.accepted": SubmissionAcceptedPayload;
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

export interface EmitResult {
  event: DomainEventName;
  totalHandlers: number;
  succeeded: number;
  failures: HandlerFailure[];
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
