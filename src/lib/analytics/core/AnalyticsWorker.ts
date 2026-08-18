import { AnalyticsEventPayload } from "./AnalyticsQueue";
import { AnalyticsOrchestrator } from "./AnalyticsOrchestrator";

/**
 * AnalyticsWorker — lightweight event processor.
 * Receives events from the in-process queue and delegates to the orchestrator.
 * No Redis, no BullMQ, no heavy AnalyticsJob DB writes for every event.
 */
export class AnalyticsWorker {
  static async processEvent(event: AnalyticsEventPayload): Promise<void> {
    try {
      await AnalyticsOrchestrator.processEvent(event);
    } catch (error: unknown) {
      const err = error as Error;
      console.error(`[AnalyticsWorker] Failed ${event.eventName}:`, err.message);
      // Don't throw — failing analytics should never crash the app
    }
  }
}
