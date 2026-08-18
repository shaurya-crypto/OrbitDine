import mongoose from "mongoose";
import Order from "@/models/Order";
import { ForecastDTO } from "../composers/ForecastComposer";

export class ForecastRefreshService {
  /**
   * Generates updates for 'actual' metrics for live events, leaving forecasted metrics untouched.
   * Generates new forecasts for future dates.
   * Returns DTOs for the composer to write.
   */
  static async updateProjections(restaurantId: string): Promise<ForecastDTO[]> {
    const restObjId = new mongoose.Types.ObjectId(restaurantId);
    const dtos: ForecastDTO[] = [];
    
    // 1. Calculate actuals for today
    const todayStr = new Date().toISOString().split("T")[0];
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const actualsPipeline = [
      { $match: { restaurantId: restObjId, createdAt: { $gte: startOfToday }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$grandTotal" },
        }
      }
    ];

    const actualsRes = await Order.aggregate(actualsPipeline);
    if (actualsRes.length > 0) {
      dtos.push({
        restaurantId,
        targetDate: todayStr,
        actualOrders: actualsRes[0].totalOrders,
        actualRevenue: actualsRes[0].totalRevenue,
        predictedOrders: undefined as any,
        predictedRevenue: undefined as any,
        confidence: undefined as any,
        sourceEvent: "updateProjections"
      });
    }

    // 2. Generate future forecast (e.g. tomorrow) based on a simple 7-day historical moving average
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const forecastPipeline = [
      { $match: { restaurantId: restObjId, createdAt: { $gte: sevenDaysAgo }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { $dayOfWeek: "$createdAt" },
          avgOrders: { $avg: 1 }, // Simple per-document avg
          totalRevenue: { $sum: "$grandTotal" },
          count: { $sum: 1 },
        }
      }
    ];

    const forecastRes = await Order.aggregate(forecastPipeline);
    const tomorrowDayOfWeek = tomorrow.getDay() + 1; // 1 (Sun) - 7 (Sat)
    
    const relevantTrend = forecastRes.find((f: any) => f._id === tomorrowDayOfWeek);
    
    if (relevantTrend) {
      const predictedOrders = relevantTrend.count; // Since it's a 1-week window, count = avg for that weekday
      const predictedRevenue = relevantTrend.totalRevenue;

      dtos.push({
        restaurantId,
        targetDate: tomorrowStr,
        predictedOrders,
        predictedRevenue,
        confidence: 70, // Baseline confidence
        sourceEvent: "updateProjections"
      });
    }

    return dtos;
  }
}
