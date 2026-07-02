import { AnalyticsEventPayload } from "./AnalyticsQueue";
import AnalyticsJob from "@/models/AnalyticsJob";
import AnalyticsAudit from "@/models/AnalyticsAudit";
import { CustomerAnalyticsService } from "../CustomerAnalyticsService";
import { RestaurantAnalyticsService } from "../RestaurantAnalyticsService";
import { MenuAnalyticsService } from "../MenuAnalyticsService";
import { DailyMetricsService } from "../DailyMetricsService";
import { LoyaltyEngine } from "../LoyaltyEngine";
import { ForecastRefreshService } from "../ForecastRefreshService";
import { RecommendationEngine } from "../RecommendationEngine";
import { HealthScoreService } from "../HealthScoreService";
import { AchievementEngine } from "../AchievementEngine";

export class AnalyticsOrchestrator {
  static async processEvent(event: AnalyticsEventPayload): Promise<void> {
    const startTime = Date.now();
    let status: "completed" | "failed" = "completed";
    let errorMessage = "";

    try {
      // Create an AnalyticsJob for observability
      const job = await AnalyticsJob.create({
        eventType: event.eventName,
        triggerId: event.data.orderId || event.data.userId || event.data.restaurantId || "system",
        status: "processing",
        createdAt: new Date(),
      });
      
      event.jobId = job._id.toString();

      // Route the event to the proper engines
      switch (event.eventName) {
        case "order_served":
          await this.handleOrderServed(event.data);
          break;
        case "order_cancelled":
        case "order_refunded":
          await this.handleOrderCancelled(event.data);
          break;
        case "payment_captured":
          await this.handlePaymentCaptured(event.data);
          break;
        case "review_submitted":
          await this.handleReviewSubmitted(event.data);
          break;
        default:
          console.warn(`AnalyticsOrchestrator: Unknown event ${event.eventName}`);
      }

      // Update the Job
      const durationMs = Date.now() - startTime;
      await AnalyticsJob.findByIdAndUpdate(event.jobId, {
        status: "completed",
        durationMs,
        updatedAt: new Date(),
      });

      // Create an Audit Log
      await AnalyticsAudit.create({
        event: event.eventName,
        startedAt: new Date(startTime),
        finishedAt: new Date(),
        durationMs,
        changedCollections: ["AnalyticsJob", "CustomerDashboardCache", "RestaurantDashboardCache"], // Can be made dynamic
        oldValues: {}, // For brevity in this V1
        newValues: { triggerData: event.data },
      });

    } catch (error: any) {
      status = "failed";
      errorMessage = error.message || "Unknown error";
      console.error(`AnalyticsOrchestrator Failed processing ${event.eventName}:`, error);

      if (event.jobId) {
        await AnalyticsJob.findByIdAndUpdate(event.jobId, {
          status: "failed",
          error: errorMessage,
          durationMs: Date.now() - startTime,
          updatedAt: new Date(),
        });
      }
    }
  }

  private static async handleOrderServed(data: any) {
    if (data.userId) {
      await CustomerAnalyticsService.sync(data.userId);
      await LoyaltyEngine.processOrder(data.userId, data.orderId);
      await AchievementEngine.checkAchievements(data.userId);
      await RecommendationEngine.generateForUser(data.userId);
    }
    
    if (data.restaurantId) {
      await DailyMetricsService.incrementOrderStats(data.restaurantId, data.orderId);
      await RestaurantAnalyticsService.sync(data.restaurantId);
      await MenuAnalyticsService.refreshItemPopularity(data.restaurantId);
      await HealthScoreService.recalculate(data.restaurantId);
      await ForecastRefreshService.updateProjections(data.restaurantId);
    }
  }

  private static async handleOrderCancelled(data: any) {
    if (data.restaurantId) {
      await DailyMetricsService.incrementCancellationStats(data.restaurantId, data.orderId);
      await RestaurantAnalyticsService.sync(data.restaurantId);
      await HealthScoreService.recalculate(data.restaurantId);
    }
  }

  private static async handlePaymentCaptured(data: any) {
    // e.g. B2B Owner Subscription Payment
    // Update owner dashboards or billing analytics here if necessary
  }

  private static async handleReviewSubmitted(data: any) {
    if (data.userId) {
      await LoyaltyEngine.processReview(data.userId);
    }
    if (data.restaurantId) {
      await RestaurantAnalyticsService.sync(data.restaurantId);
      await HealthScoreService.recalculate(data.restaurantId);
    }
  }
}
