import type { BatchStatus, StackServiceStatus } from "@/api/models";

type BaseEvent = {
  id: string;
  occurredAt: string;
};

export type IngestBatchUpdatedEvent = BaseEvent & {
  type: "ingest.batch.updated";
  batchId: string;
  status: BatchStatus;
};

export type HealthChangedEvent = BaseEvent & {
  type: "health.changed";
  service: StackServiceStatus["name"];
  status: StackServiceStatus["status"];
};

export type GraphDeltaAvailableEvent = BaseEvent & {
  type: "graph.delta.available";
  batchId: string;
  changedEntityCount: number;
};

export type LandscapeEvent =
  | IngestBatchUpdatedEvent
  | HealthChangedEvent
  | GraphDeltaAvailableEvent;

export type EventListener = (event: LandscapeEvent) => void;
export type Unsubscribe = () => void;

export type EventStreamClient = {
  connect(): void;
  close(): void;
  subscribe(listener: EventListener): Unsubscribe;
};

export class BrowserEventStreamClient implements EventStreamClient {
  private eventSource: EventSource | null = null;
  private readonly listeners = new Set<EventListener>();

  constructor(private readonly eventsUrl: string) {}

  connect(): void {
    if (this.eventSource) {
      return;
    }

    this.eventSource = new EventSource(this.eventsUrl);
    this.eventSource.addEventListener("message", (message) => {
      const event = JSON.parse(message.data as string) as LandscapeEvent;
      this.emit(event);
    });
  }

  close(): void {
    this.eventSource?.close();
    this.eventSource = null;
  }

  subscribe(listener: EventListener): Unsubscribe {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  protected emit(event: LandscapeEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }
}
