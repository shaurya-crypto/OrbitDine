import { analyticsQueue } from "./core/AnalyticsQueue";

export async function dispatchAnalytics(eventName: string, data: any): Promise<void> {
  const timestamp = new Date();
  
  // Send the event to the queue asynchronously
  // This allows the main request (like creating an order) to complete instantly
  await analyticsQueue.enqueue({
    eventName,
    data,
    timestamp,
  });
}
