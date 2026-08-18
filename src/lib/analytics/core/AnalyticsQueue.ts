import { EventEmitter } from "events";

export interface AnalyticsEventPayload {
  eventId: string;
  correlationId: string;
  eventName: string;
  data: Record<string, unknown>;
  timestamp: Date;
}

export interface IAnalyticsQueue {
  enqueue(event: AnalyticsEventPayload): Promise<void>;
}

/**
 * Lightweight in-process analytics queue.
 * Events are processed asynchronously via EventEmitter to avoid blocking API responses.
 * No Redis dependency — runs entirely in the Node.js process.
 */
class InProcessQueue extends EventEmitter implements IAnalyticsQueue {
  private initialized = false;

  constructor() {
    super();
    this.on("process_event", (event: AnalyticsEventPayload) => {
      // Lazy-import to avoid circular deps
      import("./AnalyticsWorker").then(({ AnalyticsWorker }) => {
        AnalyticsWorker.processEvent(event).catch((err) => {
          console.error("[AnalyticsQueue] Event processing failed:", err.message);
        });
      });
    });
  }

  async enqueue(event: AnalyticsEventPayload): Promise<void> {
    if (!this.initialized) {
      console.log("[AnalyticsQueue] ✓ In-process analytics queue active.");
      this.initialized = true;
    }
    // Emit asynchronously so the calling API route doesn't wait
    this.emit("process_event", event);
  }
}

// Singleton — survives hot-reloads in development
const globalForQueue = globalThis as unknown as { __analyticsQueue?: InProcessQueue };
export const analyticsQueue: IAnalyticsQueue = globalForQueue.__analyticsQueue || new InProcessQueue();
globalForQueue.__analyticsQueue = analyticsQueue as InProcessQueue;
