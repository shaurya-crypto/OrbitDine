import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongodb/db";
import Order from "@/models/Order";
import AnalyticsHealth from "@/models/AnalyticsHealth";
import ForecastMetric from "@/models/ForecastMetric";
import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";

export async function GET(req: Request) {
  const startTime = Date.now();
  try {
    const { searchParams } = new URL(req.url);
    const restaurantId = searchParams.get("restaurantId");

    if (!restaurantId) return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    
    await dbConnect();

    // LIVE OPERATIONAL DATA: Fetched directly from the live Operational Collection
    const activeOrders = await Order.find({ 
      restaurantId, 
      status: { $in: ["received", "preparing", "ready"] } 
    }).lean();

    const activeCount = activeOrders.length;
    
    // Calculate live delay (Orders waiting over 25 mins)
    const delayedOrders = activeOrders
      .filter((o: any) => {
        const waitingTime = (Date.now() - new Date(o.createdAt).getTime()) / 60000;
        return waitingTime > 25;
      })
      .map((o: any) => ({
        orderId: o._id,
        items: o.items.map((i: any) => `${i.quantity}x ${i.name}`).join(", "),
        delayMins: Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 60000) - 25
      }));

    // HISTORICAL ANALYTICS DATA: Fetched ONLY from the Cache Layer
    const healthCache = await AnalyticsHealth.findOne({ restaurantId }).lean();
    
    // Future Forecast Data
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    const todayStr = new Date().toISOString().split("T")[0];
    
    // Try to find today's forecast, fallback to tomorrow's if none for today
    const forecast = await ForecastMetric.findOne({ restaurantId, date: { $in: [todayStr, tomorrowStr] } })
      .sort({ date: 1 })
      .lean();

    const restCache = await RestaurantDashboardCache.findOne({ restaurantId }).lean();
    
    // Cache Fallback Logic (Graceful Degradation)
    if (!healthCache) {
      // Trigger a background build
      const { dispatchAnalytics } = await import("@/lib/analytics/dispatchAnalytics");
      await dispatchAnalytics("force_rebuild", { restaurantId });

      return NextResponse.json({
        cacheStatus: "building",
        rebuilding: true,
        activeOrders: activeCount,
        delayedOrders,
        estimatedWaitMins: 0,
        actualPrepMins: 0,
        efficiency: 0,
        projectedWaitMins: 0,
        hotItem: restCache?.topSellingItem || "...",
        forecastTitle: "Warming Up",
        forecastDescription: "Analytics engine is building cache. Predictions unavailable.",
        staffRecommendations: [],
        lastUpdated: new Date()
      });
    }

    const isHighLoad = forecast ? forecast.predictedOrders > 20 : activeCount > 10;
    const hotItem = restCache?.topSellingItem || "Trending";

    const payload = {
      cacheStatus: "hit",
      activeOrders: activeCount,
      estimatedWaitMins: 15, // Should be fetched from cache/AI insight explicitly, no inline formulas
      actualPrepMins: healthCache?.kitchenScore ? Math.floor((healthCache as any).kitchenScore / 2) : 0,
      efficiency: (healthCache as any)?.operationalScore || 0,
      delayedOrders,
      projectedWaitMins: forecast ? 25 : 0, // No inline math
      hotItem,
      forecastTitle: isHighLoad ? "High Load Expected" : (forecast ? "Normal Load Expected" : "Warming Up"),
      forecastDescription: forecast 
        ? `Predicting ${forecast.predictedOrders} orders based on historical data for this time slot.` 
        : "Analytics engine is building cache. Predictions unavailable.",
      staffRecommendations: forecast ? [
        `Prep ${hotItem} early (trending)`,
        isHighLoad ? "Assign 2 runners to dining area" : "Standard staffing is sufficient"
      ] : ["No recommendations at this time."],
      lastUpdated: (healthCache as any).lastUpdated,
      generatedAt: (healthCache as any).generatedAt || new Date(),
    };

    const latency = Date.now() - startTime;
    console.log(`[Kitchen API] Cache: HIT | Latency: ${latency}ms | Age: ${Date.now() - new Date(payload.lastUpdated).getTime()}ms`);

    return NextResponse.json(payload);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
