import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb/db";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import Order from "@/models/Order";
import OrderSession from "@/models/OrderSession";
import Restaurant from "@/models/Restaurant";
import { memoryCache } from "@/lib/cache/MemoryCache";

/**
 * DailyMetricsService — Handles daily rollups and resets.
 * 
 * Runs once at midnight (via setInterval) to:
 * 1. Reset daily counters (revenueToday, totalOrdersToday)
 * 2. Recalculate weekly/monthly/yearly totals from Order collection
 * 3. Update last7DaysData for charts
 * 4. Update active tables count
 * 5. Update peak hour data
 */
export class DailyMetricsService {
  private static initialized = false;

  /**
   * Initialize the daily rollup scheduler.
   * Call this once when the server starts.
   */
  static init() {
    if (this.initialized) return;
    this.initialized = true;

    // Calculate ms until next midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    // Schedule first run at midnight, then every 24 hours
    setTimeout(() => {
      this.runDailyRollup();
      setInterval(() => this.runDailyRollup(), 24 * 60 * 60 * 1000);
    }, msUntilMidnight);

    console.log(`[DailyMetrics] Scheduled daily rollup in ${Math.round(msUntilMidnight / 60000)} minutes.`);
  }

  /**
   * Run the daily rollup for ALL restaurants.
   */
  static async runDailyRollup() {
    try {
      await connectToDatabase();
      console.log("[DailyMetrics] Starting daily rollup...");

      const restaurants = await Restaurant.find({ isActive: true }).select("_id").lean();

      for (const restaurant of restaurants) {
        try {
          await this.rollupForRestaurant(restaurant._id.toString());
        } catch (err) {
          console.error(`[DailyMetrics] Rollup failed for ${restaurant._id}:`, (err as Error).message);
        }
      }

      console.log(`[DailyMetrics] Daily rollup complete for ${restaurants.length} restaurants.`);
    } catch (err) {
      console.error("[DailyMetrics] Daily rollup error:", (err as Error).message);
    }
  }

  /**
   * Rollup for a single restaurant.
   * Recalculates time-bucketed metrics from Order collection.
   */
  static async rollupForRestaurant(restaurantId: string) {
    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    const now = new Date();
    const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const thirtyDaysAgo = new Date(now); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const oneYearAgo = new Date(now); oneYearAgo.setDate(oneYearAgo.getDate() - 365);

    // Single aggregation for all time buckets
    const [results] = await Order.aggregate([
      { $match: { restaurantId: restObjId, status: { $ne: "cancelled" } } },
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: startOfToday } } },
            { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
          ],
          week: [
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
          ],
          month: [
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
          ],
          year: [
            { $match: { createdAt: { $gte: oneYearAgo } } },
            { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
          ],
          allTime: [
            { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
          ],
          last7Days: [
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                revenue: { $sum: "$grandTotal" },
                orders: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          statusBreakdown: [
            { $group: { _id: "$status", count: { $sum: 1 } } },
          ],
          peakHours: [
            { $group: { _id: { $hour: "$createdAt" }, orders: { $sum: 1 } } },
            { $sort: { orders: -1 } },
            { $limit: 1 },
          ],
          hourlyDistribution: [
            {
              $group: {
                _id: { dayOfWeek: { $dayOfWeek: "$createdAt" }, hour: { $hour: "$createdAt" } },
                orders: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const today = results.today[0] || { revenue: 0, orders: 0 };
    const week = results.week[0] || { revenue: 0, orders: 0 };
    const month = results.month[0] || { revenue: 0, orders: 0 };
    const year = results.year[0] || { revenue: 0, orders: 0 };
    const allTime = results.allTime[0] || { revenue: 0, orders: 0 };
    const peakHourData = results.peakHours[0] || { _id: "N/A" };

    const last7DaysData = (results.last7Days || []).map((d: any) => ({
      date: d._id,
      revenue: parseFloat(d.revenue.toFixed(2)),
      orders: d.orders || 0,
    }));

    const orderBreakdown = { received: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
    (results.statusBreakdown || []).forEach((s: any) => {
      if (s._id in orderBreakdown) {
        (orderBreakdown as any)[s._id] = s.count;
      }
    });

    // Active tables
    const activeTables = await OrderSession.countDocuments({
      restaurantId: restObjId,
      status: "active",
    });

    // Pending orders (live count)
    const pendingOrders = await Order.countDocuments({
      restaurantId: restObjId,
      status: { $in: ["received", "preparing", "ready"] },
    });

    await RestaurantDashboardCache.findOneAndUpdate(
      { restaurantId: restObjId },
      {
        $set: {
          revenueToday: parseFloat(today.revenue.toFixed(2)),
          totalOrdersToday: today.orders,
          revenueWeek: parseFloat(week.revenue.toFixed(2)),
          totalOrdersWeek: week.orders,
          revenueMonth: parseFloat(month.revenue.toFixed(2)),
          totalOrdersMonth: month.orders,
          revenueYear: parseFloat(year.revenue.toFixed(2)),
          totalOrdersYear: year.orders,
          revenueAll: parseFloat(allTime.revenue.toFixed(2)),
          totalOrdersAll: allTime.orders,
          activeTables,
          pendingOrders,
          peakHour: peakHourData._id !== "N/A" ? `${peakHourData._id.toString().padStart(2, "0")}:00` : "N/A",
          orderStatusBreakdown: orderBreakdown,
          last7DaysData,
          hourlyData: results.hourlyDistribution || [],
          lastUpdated: new Date(),
          generatedAt: new Date(),
          generatedBy: "DailyMetricsService",
        },
      },
      { upsert: true }
    );

    // Clear memory cache for this restaurant
    memoryCache.invalidate(`dashboard:${restaurantId}`);
  }
}

// Auto-initialize when this module is loaded
DailyMetricsService.init();
