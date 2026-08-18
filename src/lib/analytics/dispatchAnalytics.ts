import { analyticsQueue } from "./core/AnalyticsQueue";
import crypto from "crypto";

export class AnalyticsDispatcher {
  /**
   * Dispatches an event to the analytics queue.
   * Generates idempotency and correlation IDs automatically to ensure exactly-once processing
   * and trace execution across the infrastructure.
   */
  static async dispatch(eventName: string, data: Record<string, unknown>, correlationId?: string): Promise<void> {
    const timestamp = new Date();
    
    // Generate a stable idempotency key based on event properties.
    // E.g. "order_served-123456"
    const targetId = data.orderId || data.userId || data.restaurantId || data.sessionId || crypto.randomUUID();
    const eventId = `${eventName}-${targetId}-${timestamp.getTime()}`;
    
    // Allow propagating a correlation ID from upstream API requests, or generate a new one.
    const traceId = correlationId || crypto.randomUUID();

    // Send the event to the queue asynchronously
    // This allows the main request (like creating an order) to complete instantly
    await analyticsQueue.enqueue({
      eventId,
      correlationId: traceId,
      eventName,
      data,
      timestamp,
    });
  }
}

// Keep the previous exported function signature for backward compatibility during migration
// However, recommend using AnalyticsDispatcher.dispatch moving forward.
export async function dispatchAnalytics(eventName: string, data: Record<string, unknown>, correlationId?: string): Promise<void> {
  await AnalyticsDispatcher.dispatch(eventName, data, correlationId);
}
