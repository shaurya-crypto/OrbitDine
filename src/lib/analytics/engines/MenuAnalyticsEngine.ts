import mongoose from "mongoose";
import Order from "@/models/Order";
import { MenuAnalyticsUpdate } from "../composers/MenuAnalyticsComposer";

export class MenuAnalyticsEngine {
  /**
   * Analyzes menu item performance (best sellers, revenue, margin)
   * using pure MongoDB aggregations.
   */
  static async calculateItemPerformance(restaurantId: string, eventId: string): Promise<MenuAnalyticsUpdate> {
    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    const pipeline: mongoose.PipelineStage[] = [
      { $match: { restaurantId: restObjId, status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.menuItemId",
          name: { $first: "$items.name" },
          quantitySold: { $sum: "$items.quantity" },
          totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      {
        $facet: {
          topSellers: [
            { $sort: { quantitySold: -1 } },
            { $limit: 10 },
            {
              $project: {
                _id: "$name",
                totalSold: "$quantitySold",
                revenue: "$totalRevenue"
              }
            }
          ],
          worstSellers: [
            { $sort: { quantitySold: 1 } },
            { $limit: 10 },
            {
              $project: {
                _id: "$name",
                totalSold: "$quantitySold",
                revenue: "$totalRevenue"
              }
            }
          ]
        }
      }
    ];

    const [results] = await Order.aggregate(pipeline);

    if (!results || (!results.topSellers.length && !results.worstSellers.length)) {
      return { restaurantId, sourceEvents: [eventId] };
    }


    return {
      restaurantId,
      sourceEvents: [eventId],
      topSellingItems: results.topSellers || [],
      worstSellingItems: results.worstSellers || []
    };
  }
}
