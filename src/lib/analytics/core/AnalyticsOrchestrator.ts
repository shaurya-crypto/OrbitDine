import { AnalyticsEventPayload } from "./AnalyticsQueue";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import Order from "@/models/Order";
import Review from "@/models/Review";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb/db";
import { memoryCache } from "@/lib/cache/MemoryCache";

// Import heavy engines — used ONLY for force_rebuild
import { RestaurantAnalyticsEngine } from "../engines/RestaurantAnalyticsEngine";
import { RestaurantDashboardComposer } from "../composers/RestaurantDashboardComposer";
import { MenuAnalyticsEngine } from "../engines/MenuAnalyticsEngine";
import { MenuAnalyticsComposer } from "../composers/MenuAnalyticsComposer";
import { HealthScoreEngine } from "../engines/HealthScoreEngine";
import { HealthComposer } from "../composers/HealthComposer";
import { ForecastRefreshService } from "../engines/ForecastRefreshService";
import { ForecastComposer } from "../composers/ForecastComposer";

// Customer engines (lightweight, keep as-is)
import { CustomerOrderAnalytics } from "../engines/CustomerOrderAnalytics";
import { CustomerPreferenceAnalytics } from "../engines/CustomerPreferenceAnalytics";
import { CustomerVisitAnalytics } from "../engines/CustomerVisitAnalytics";
import { CustomerDashboardComposer } from "../composers/CustomerDashboardComposer";
import { LoyaltyEngine } from "../engines/LoyaltyEngine";
import { AchievementEngine } from "../engines/AchievementEngine";

/**
 * AnalyticsOrchestrator — routes events to the appropriate handler.
 * 
 * KEY DESIGN: Uses atomic $inc/$set operations for real-time events.
 * Full recalculation only happens on explicit "force_rebuild" (admin action).
 */
export class AnalyticsOrchestrator {
  static async processEvent(event: AnalyticsEventPayload): Promise<void> {
    await connectToDatabase();

    switch (event.eventName) {
      case "checkout_started":
        await this.handleNewOrder(event.data);
        break;
      case "order_served":
        await this.handleOrderServed(event.data);
        break;
      case "order_cancelled":
      case "order_refunded":
        await this.handleOrderCancelled(event.data);
        break;
      case "review_submitted":
        await this.handleReviewSubmitted(event.data);
        break;
      case "force_rebuild":
        await this.handleForceRebuild(event.data, event.eventId);
        break;
      case "add_to_cart":
      case "remove_from_cart":
      case "customer_login":
      case "customer_registration":
      case "payment_captured":
        // Lightweight events — no dashboard cache update needed
        break;
      default:
        // Unknown events are silently ignored
        break;
    }
  }

  /**
   * New order created → increment pending orders + today totals.
   * Uses atomic $inc — O(1), ~1ms.
   */
  private static async handleNewOrder(data: Record<string, unknown>) {
    const restaurantId = data.restaurantId as string;
    if (!restaurantId) return;

    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    await RestaurantDashboardCache.findOneAndUpdate(
      { restaurantId: restObjId },
      {
        $inc: { pendingOrders: 1 },
        $set: { lastUpdated: new Date() },
      },
      { upsert: true }
    );

    // Invalidate memory cache so next read gets fresh data
    memoryCache.invalidate(`dashboard:${restaurantId}`);
  }

  /**
   * Order served → increment revenue, decrement pending, update totals.
   * Fetches the order's grandTotal for the revenue increment.
   */
  private static async handleOrderServed(data: Record<string, unknown>) {
    const restaurantId = data.restaurantId as string;
    const orderId = data.orderId as string;
    const userId = data.userId as string;

    if (restaurantId) {
      const restObjId = new mongoose.Types.ObjectId(restaurantId);

      // Get the order total for revenue increment
      let grandTotal = 0;
      if (orderId) {
        const order = await Order.findById(orderId).select("grandTotal").lean();
        grandTotal = (order as any)?.grandTotal || 0;
      }

      await RestaurantDashboardCache.findOneAndUpdate(
        { restaurantId: restObjId },
        {
          $inc: {
            pendingOrders: -1,
            revenueToday: grandTotal,
            totalOrdersToday: 1,
            revenueWeek: grandTotal,
            totalOrdersWeek: 1,
            revenueMonth: grandTotal,
            totalOrdersMonth: 1,
            revenueYear: grandTotal,
            totalOrdersYear: 1,
            revenueAll: grandTotal,
            totalOrdersAll: 1,
            "orderStatusBreakdown.served": 1,
          },
          $set: { lastUpdated: new Date() },
        },
        { upsert: true }
      );

      memoryCache.invalidate(`dashboard:${restaurantId}`);
    }

    // Customer analytics (lightweight — these are already efficient)
    if (userId) {
      try {
        const [orderAnalytics, prefAnalytics, visitAnalytics] = await Promise.all([
          CustomerOrderAnalytics.calculate(userId, ""),
          CustomerPreferenceAnalytics.calculate(userId, ""),
          CustomerVisitAnalytics.calculate(userId, ""),
        ]);
        await CustomerDashboardComposer.composeAndWrite(userId, [orderAnalytics, prefAnalytics, visitAnalytics]);

        if (data.orderId) {
          await LoyaltyEngine.processOrder(userId, data.orderId as string);
          await AchievementEngine.checkAchievements(userId);
        }
      } catch (err) {
        console.error("[Orchestrator] Customer analytics failed (non-blocking):", (err as Error).message);
      }
    }
  }

  /**
   * Order cancelled → decrement pending, update breakdown.
   */
  private static async handleOrderCancelled(data: Record<string, unknown>) {
    const restaurantId = data.restaurantId as string;
    if (!restaurantId) return;

    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    await RestaurantDashboardCache.findOneAndUpdate(
      { restaurantId: restObjId },
      {
        $inc: {
          pendingOrders: -1,
          "orderStatusBreakdown.cancelled": 1,
        },
        $set: { lastUpdated: new Date() },
      },
      { upsert: true }
    );

    memoryCache.invalidate(`dashboard:${restaurantId}`);
  }

  /**
   * Review submitted → recalculate average rating (lightweight query).
   */
  private static async handleReviewSubmitted(data: Record<string, unknown>) {
    const restaurantId = data.restaurantId as string;
    const userId = data.userId as string;

    if (userId) {
      try {
        await LoyaltyEngine.processReview(userId);
      } catch (err) {
        // Non-blocking
      }
    }

    if (!restaurantId) return;

    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    // Lightweight: just recalculate rating stats
    const [ratingResult] = await Review.aggregate([
      { $match: { restaurantId: restObjId } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
          positive: { $sum: { $cond: [{ $gte: ["$rating", 4] }, 1, 0] } },
          negative: { $sum: { $cond: [{ $lte: ["$rating", 2] }, 1, 0] } },
        },
      },
    ]);

    // Get rating distribution
    const distResults = await Review.aggregate([
      { $match: { restaurantId: restObjId } },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]);

    const distribution: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    distResults.forEach((d: any) => {
      if (distribution.hasOwnProperty(d._id.toString())) {
        distribution[d._id.toString()] = d.count;
      }
    });

    // Get recent reviews for display
    const recentReviews = await Review.find({ restaurantId: restObjId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("rating comment userName createdAt")
      .lean();

    if (ratingResult) {
      await RestaurantDashboardCache.findOneAndUpdate(
        { restaurantId: restObjId },
        {
          $set: {
            averageRating: ratingResult.avgRating.toFixed(1),
            recentReviews,
            feedback: {
              totalReviews: ratingResult.totalReviews,
              positiveReviews: ratingResult.positive,
              negativeReviews: ratingResult.negative,
              distribution,
              ratingTrend: [], // Will be populated by daily rollup
            },
            lastUpdated: new Date(),
          },
        },
        { upsert: true }
      );
    }

    memoryCache.invalidate(`dashboard:${restaurantId}`);
  }

  /**
   * Force rebuild — FULL recalculation. Admin action only.
   * This is the only path that uses the heavy aggregation engines.
   */
  private static async handleForceRebuild(data: Record<string, unknown>, eventId: string) {
    const restaurantId = data.restaurantId as string;
    if (!restaurantId) return;

    console.log(`[Orchestrator] Force rebuilding cache for restaurant: ${restaurantId}`);

    try {
      const [restUpdate, menuUpdate] = await Promise.all([
        RestaurantAnalyticsEngine.calculateFinancials(restaurantId, eventId),
        MenuAnalyticsEngine.calculateItemPerformance(restaurantId, eventId),
      ]);
      
      await Promise.all([
        RestaurantDashboardComposer.composeAndWrite(restaurantId, [restUpdate]),
        MenuAnalyticsComposer.composeAndWrite(restaurantId, [menuUpdate]),
      ]);

      const healthDto = await HealthScoreEngine.recalculate(restaurantId);
      await HealthComposer.composeAndWrite(restaurantId, healthDto);

      const forecastDtos = await ForecastRefreshService.updateProjections(restaurantId);
      await ForecastComposer.composeAndWrite(restaurantId, forecastDtos);

      console.log(`[Orchestrator] Force rebuild complete for: ${restaurantId}`);
    } catch (err) {
      console.error(`[Orchestrator] Force rebuild failed for ${restaurantId}:`, (err as Error).message);
    }

    memoryCache.invalidate(`dashboard:${restaurantId}`);
  }
}
