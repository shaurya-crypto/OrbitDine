import mongoose from "mongoose";
import OrderSession from "@/models/OrderSession";
import { CustomerDashboardUpdate } from "../composers/CustomerDashboardComposer";

export class CustomerPreferenceAnalytics {
  /**
   * Identifies favorite items and preferred restaurants
   * using MongoDB aggregation pipelines.
   */
  static async calculate(userId: string, eventId: string): Promise<CustomerDashboardUpdate> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Pipeline 1: Favorite Item
    const itemPipeline: mongoose.PipelineStage[] = [
      { $match: { userId: userObjId, status: "completed" } },
      { $unwind: "$cart" },
      {
        $group: {
          _id: "$cart.name",
          count: { $sum: "$cart.quantity" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ];

    // Pipeline 2: Preferred Restaurant
    const restaurantPipeline: mongoose.PipelineStage[] = [
      { $match: { userId: userObjId, status: "completed" } },
      {
        $group: {
          _id: "$restaurantId",
          visits: { $sum: 1 },
        },
      },
      { $sort: { visits: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: "restaurants",
          localField: "_id",
          foreignField: "_id",
          as: "restaurantDetails",
        },
      },
      { $unwind: "$restaurantDetails" },
      {
        $project: {
          _id: 1,
          visits: 1,
          name: "$restaurantDetails.name",
          image: "$restaurantDetails.image",
        },
      },
    ];

    // Execute pipelines concurrently
    const [itemResult, restaurantResult] = await Promise.all([
      OrderSession.aggregate(itemPipeline),
      OrderSession.aggregate(restaurantPipeline),
    ]);

    const update: CustomerDashboardUpdate = {
      userId,
      sourceEvents: [eventId],
    };

    if (itemResult.length > 0) {
      update.favoriteItem = {
        name: itemResult[0]._id,
        count: itemResult[0].count,
      };
    }

    if (restaurantResult.length > 0) {
      update.preferredRestaurant = {
        id: restaurantResult[0]._id,
        name: restaurantResult[0].name,
        image: restaurantResult[0].image || "",
        visits: restaurantResult[0].visits,
      };
    }

    return update;
  }
}
