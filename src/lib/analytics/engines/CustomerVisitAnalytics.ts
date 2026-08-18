import mongoose from "mongoose";
import OrderSession from "@/models/OrderSession";
import { CustomerDashboardUpdate } from "../composers/CustomerDashboardComposer";

export class CustomerVisitAnalytics {
  /**
   * Calculates visit frequency, favorite hours, and segment details
   * using MongoDB aggregation pipelines.
   */
  static async calculate(userId: string, eventId: string): Promise<CustomerDashboardUpdate> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    const pipeline = [
      { $match: { userId: userObjId, status: "completed" } },
      {
        $facet: {
          favoriteHours: [
            {
              $project: {
                hour: { $hour: "$createdAt" },
              },
            },
            {
              $group: {
                _id: "$hour",
                orders: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          dates: [
            {
              $group: {
                _id: null,
                lastOrderDate: { $max: "$createdAt" },
                firstOrderDate: { $min: "$createdAt" },
                totalOrders: { $sum: 1 },
              },
            },
          ],
        },
      },
    ];

    const results = await OrderSession.aggregate(pipeline as mongoose.PipelineStage[]);
    
    if (results.length === 0 || results[0].dates.length === 0) {
      return { userId, sourceEvents: [eventId] };
    }

    const { favoriteHours, dates } = results[0];
    const dateData = dates[0];
    
    // Format favoriteHoursChart (e.g. "14:00" -> 5 orders)
    const favoriteHoursChart = favoriteHours.map((h: any) => ({
      hour: `${h._id.toString().padStart(2, '0')}:00`,
      orders: h.orders,
    }));

    // Calculate Visit Frequency & Churn Risk purely mathematically
    // (Though $dateDiff in Mongo could do this, we'll keep it simple for now)
    const now = Date.now();
    const daysSinceLastOrder = (now - new Date(dateData.lastOrderDate).getTime()) / (1000 * 3600 * 24);
    
    let customerSegment = "new_customer";
    if (daysSinceLastOrder > 90) customerSegment = "inactive";
    else if (daysSinceLastOrder > 60) customerSegment = "churn_risk";
    else if (dateData.totalOrders >= 20) customerSegment = "vip";
    else if (dateData.totalOrders >= 10) customerSegment = "loyal";
    else if (dateData.totalOrders >= 3) customerSegment = "regular";

    let churnRisk = 0;
    if (daysSinceLastOrder > 90) churnRisk = 100;
    else if (daysSinceLastOrder > 60) churnRisk = 75;
    else if (daysSinceLastOrder > 30) churnRisk = 30;
    else churnRisk = 5;

    return {
      userId,
      sourceEvents: [eventId],
      favoriteHoursChart,
      customerSegment,
      churnRisk,
    };
  }
}
