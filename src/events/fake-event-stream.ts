import type {
  EventListener,
  EventStreamClient,
  LandscapeEvent,
  Unsubscribe,
} from "./event-stream";

export type FakeEventStreamClient = EventStreamClient & {
  emit(event: LandscapeEvent): void;
};

export function createFakeEventStreamClient(): FakeEventStreamClient {
  const listeners = new Set<EventListener>();
  let connected = false;

  return {
    connect() {
      connected = true;
    },

    close() {
      connected = false;
      listeners.clear();
    },

    subscribe(listener: EventListener): Unsubscribe {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    emit(event: LandscapeEvent) {
      if (!connected) {
        connected = true;
      }
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}
