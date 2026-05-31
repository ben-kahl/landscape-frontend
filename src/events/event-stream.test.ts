import { describe, expect, it, vi } from "vitest";

import { createFakeEventStreamClient } from "./fake-event-stream";
import type { LandscapeEvent } from "./event-stream";

describe("event stream client", () => {
  it("delivers typed global events to subscribers", () => {
    const client = createFakeEventStreamClient();
    const received: LandscapeEvent[] = [];

    client.subscribe((event) => received.push(event));
    client.emit({
      id: "event-1",
      type: "ingest.batch.updated",
      occurredAt: "2026-05-31T18:05:00Z",
      batchId: "batch-aurora-docs",
      status: "running",
    });
    client.emit({
      id: "event-2",
      type: "health.changed",
      occurredAt: "2026-05-31T18:05:01Z",
      service: "Neo4j",
      status: "ok",
    });
    client.emit({
      id: "event-3",
      type: "graph.delta.available",
      occurredAt: "2026-05-31T18:05:02Z",
      batchId: "batch-aurora-docs",
      changedEntityCount: 3,
    });

    expect(received.map((event) => event.type)).toEqual([
      "ingest.batch.updated",
      "health.changed",
      "graph.delta.available",
    ]);
  });

  it("stops delivering events after unsubscribe", () => {
    const client = createFakeEventStreamClient();
    const listener = vi.fn();

    const unsubscribe = client.subscribe(listener);
    unsubscribe();
    client.emit({
      id: "event-4",
      type: "ingest.batch.updated",
      occurredAt: "2026-05-31T18:05:03Z",
      batchId: "batch-aurora-docs",
      status: "completed",
    });

    expect(listener).not.toHaveBeenCalled();
  });
});
