import type {
  DomainEventHandler,
  DomainEventMap,
  DomainEventName,
  EmitResult,
  EventOutboxPort,
  HandlerFailure,
} from "./types";

interface RegisteredHandler<K extends DomainEventName> {
  name: string;
  fn: DomainEventHandler<K>;
}

/**
 * Lightweight, reliable in-process domain event bus.
 *
 * - Isolates subscriber failures via `Promise.allSettled` so one failing
 *   handler never blocks or crashes other subscribers.
 * - Reports all failures in `EmitResult` and logs them so events are never
 *   silently lost.
 * - Supports an optional `EventOutboxPort` to durably enqueue failed handlers
 *   or deferred background events when configured.
 */
export class DomainEventBus {
  private handlers = new Map<
    DomainEventName,
    RegisteredHandler<DomainEventName>[]
  >();
  private outbox: EventOutboxPort | null = null;

  /** Attach an optional durable outbox for failed/deferred event delivery. */
  setOutbox(outbox: EventOutboxPort | null): void {
    this.outbox = outbox;
  }

  /**
   * Register a named subscriber for a domain event.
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
    list.push(entry);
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
  ): Promise<EmitResult> {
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

    return {
      event,
      totalHandlers: list.length,
      succeeded,
      failures,
    };
  }

  /** Remove all registered handlers (primarily for unit tests). */
  clear(): void {
    this.handlers.clear();
  }
}

export const domainEvents = new DomainEventBus();
