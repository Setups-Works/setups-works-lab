import type {
  DomainEventHandler,
  DomainEventMap,
  DomainEventName,
  EmitOptions,
  EmitResult,
  EventOutboxPort,
  HandlerFailure,
} from "./types";

interface RegisteredHandler<K extends DomainEventName> {
  name: string;
  fn: DomainEventHandler<K>;
}

const MAX_PROCESSED_IDS = 1000;

/**
 * Lightweight, reliable in-process domain event bus.
 *
 * - Idempotent registration: registering the same `handlerName` for an event
 *   replaces the previous handler, preventing duplicate execution on HMR.
 * - Optional `eventId` deduplication: skips duplicate emits of the same
 *   `(event, eventId)` once all handlers have succeeded.
 * - Failure isolation: `Promise.allSettled` ensures one failing handler never
 *   blocks other subscribers, and failures are logged and returned explicitly.
 * - Outbox hook: forwards failed events to an optional `EventOutboxPort` when
 *   configured. (Note: without a persistent outbox attached, delivery is
 *   in-process only and does not survive process crashes.)
 */
export class DomainEventBus {
  private handlers = new Map<
    DomainEventName,
    RegisteredHandler<DomainEventName>[]
  >();
  private processedIds = new Set<string>();
  private outbox: EventOutboxPort | null = null;

  /** Attach an optional durable outbox for failed/deferred event delivery. */
  setOutbox(outbox: EventOutboxPort | null): void {
    this.outbox = outbox;
  }

  /**
   * Register a named subscriber for a domain event.
   * Replaces any existing handler with the same `handlerName` on `event`.
   * Returns an unsubscribe function.
   */
  on<K extends DomainEventName>(
    event: K,
    handlerName: string,
    handler: DomainEventHandler<K>,
  ): () => void {
    const list = this.handlers.get(event) ?? [];
    const entry: RegisteredHandler<DomainEventName> = {
      name: handlerName,
      fn: handler as DomainEventHandler<DomainEventName>,
    };
    const existingIdx = list.findIndex((h) => h.name === handlerName);
    if (existingIdx >= 0) {
      list[existingIdx] = entry;
    } else {
      list.push(entry);
    }
    this.handlers.set(event, list);

    return () => {
      const current = this.handlers.get(event);
      if (!current) return;
      const next = current.filter((h) => h !== entry);
      if (next.length === 0) {
        this.handlers.delete(event);
      } else {
        this.handlers.set(event, next);
      }
    };
  }

  /**
   * Emit an event and await all registered handlers with failure isolation.
   * If an outbox is configured and any handler fails, the event is enqueued
   * for retry/inspection so it is never silently lost.
   */
  async emit<K extends DomainEventName>(
    event: K,
    payload: DomainEventMap[K],
    options?: EmitOptions,
  ): Promise<EmitResult> {
    const dedupKey = options?.eventId ? `${event}:${options.eventId}` : null;
    if (dedupKey && this.processedIds.has(dedupKey)) {
      return {
        event,
        totalHandlers: 0,
        succeeded: 0,
        failures: [],
        deduplicated: true,
      };
    }

    const list = this.handlers.get(event) ?? [];
    if (list.length === 0) {
      return { event, totalHandlers: 0, succeeded: 0, failures: [] };
    }

    const settled = await Promise.allSettled(
      list.map(async (entry) => {
        await entry.fn(payload);
        return entry.name;
      }),
    );

    const failures: HandlerFailure[] = [];
    let succeeded = 0;

    settled.forEach((outcome, index) => {
      const handlerName = list[index]?.name ?? `handler_${index}`;
      if (outcome.status === "fulfilled") {
        succeeded += 1;
      } else {
        const err =
          outcome.reason instanceof Error
            ? outcome.reason
            : new Error(String(outcome.reason));
        failures.push({ event, handlerName, error: err });
        console.error(
          `[DomainEventBus] Handler "${handlerName}" failed for "${event}":`,
          err,
        );
      }
    });

    if (failures.length > 0 && this.outbox) {
      const failedNames = failures.map((f) => f.handlerName).join(", ");
      try {
        await this.outbox.enqueue(event, payload, `failed_handlers:${failedNames}`);
      } catch (outboxErr) {
        console.error(
          `[DomainEventBus] Failed to enqueue "${event}" to outbox:`,
          outboxErr,
        );
      }
    }

    // Only mark eventId as processed when every handler succeeded so failed
    // events remain eligible for retry.
    if (dedupKey && failures.length === 0) {
      this.processedIds.add(dedupKey);
      if (this.processedIds.size > MAX_PROCESSED_IDS) {
        const oldest = this.processedIds.values().next().value;
        if (oldest !== undefined) this.processedIds.delete(oldest);
      }
    }

    return {
      event,
      totalHandlers: list.length,
      succeeded,
      failures,
    };
  }

  /** Remove all registered handlers and processed event IDs (primarily for tests). */
  clear(): void {
    this.handlers.clear();
    this.processedIds.clear();
  }
}

export const domainEvents = new DomainEventBus();
