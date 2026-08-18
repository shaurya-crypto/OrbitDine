import mongoose from "mongoose";
import OrderSession from "@/models/OrderSession";
import { CustomerDashboardUpdate } from "../composers/CustomerDashboardComposer";

export class CustomerOrderAnalytics {
  /**
   * Aggregates completed sessions and their bills to calculate 
   * total orders, total spent, and average order value.
   * Pure MongoDB aggregation, no Node.js loops.
   */
  static async calculate(userId: string, eventId: string): Promise<CustomerDashboardUpdate> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    const pipeline = [
      // 1. Match only completed sessions for this user
      { $match: { userId: userObjId, status: "completed" } },
      
      // 2. Lookup corresponding bills for these sessions
      {
        $lookup: {
          from: "bills",
          localField: "_id",
          foreignField: "sessionId",
          as: "bill",
        },
      },
      
      // 3. Unwind bill array (should be 1:1, but preserves sessions without bills as 0)
      {
        $unwind: {
          path: "$bill",
          preserveNullAndEmptyArrays: true,
        },
      },
      
      // 4. Group by null to aggregate across all matched sessions
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: { $ifNull: ["$bill.grandTotal", 0] } },
        },
      },
      
      // 5. Project final values, calculating average order value
      {
        $project: {
          _id: 0,
          totalOrders: 1,
          totalSpent: 1,
          averageOrderValue: {
            $cond: [
              { $gt: ["$totalOrders", 0] },
              { $divide: ["$totalSpent", "$totalOrders"] },
              0,
            ],
          },
        },
      },
    ];

    const results = await OrderSession.aggregate(pipeline);

    if (results.length === 0) {
      return {
        userId,
        sourceEvents: [eventId],
        totalOrders: 0,
        totalSpent: 0,
        averageOrderValue: 0,
      };
    }

    const data = results[0];

    return {
      userId,
      sourceEvents: [eventId],
      totalOrders: data.totalOrders,
      totalSpent: parseFloat(data.totalSpent.toFixed(2)),
      averageOrderValue: parseFloat(data.averageOrderValue.toFixed(2)),
    };
  }
}
