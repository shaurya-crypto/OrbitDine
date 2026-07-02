export interface AnalyticsEventPayload {
  eventName: string;
  data: any;
  timestamp: Date;
  jobId?: string; // For tracking observability
}

export interface IAnalyticsQueue {
  enqueue(event: AnalyticsEventPayload): Promise<void>;
}

// In-Memory implementation that simply defers execution to the orchestrator
// In the future, this can be swapped with BullMQ / RabbitMQ / SQS
import { AnalyticsOrchestrator } from "./AnalyticsOrchestrator";

export class InMemoryAnalyticsQueue implements IAnalyticsQueue {
  async enqueue(event: AnalyticsEventPayload): Promise<void> {
    // Fire and forget, simulating an async queue processor
    setImmediate(() => {
      AnalyticsOrchestrator.processEvent(event).catch(err => {
        console.error("Queue Processing Error:", err);
      });
    });
  }
}

export const analyticsQueue = new InMemoryAnalyticsQueue();
