import mongoose from "mongoose";
import OrderSession from "@/models/OrderSession";
import MenuItem from "@/models/MenuItem";
import { RecommendationDTO } from "../composers/RecommendationComposer";

export class RecommendationEngine {
  /**
   * Generates recommendations based on purchase frequency, category affinity, 
   * and global item popularity. Pure MongoDB aggregations.
   * Returns DTOs for the composer.
   */
  static async generateForUser(userId: string): Promise<RecommendationDTO[]> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    // 1. Find user's top categories and restaurants
    const affinityPipeline = [
      { $match: { userId: userObjId, status: "completed" } },
      { $unwind: "$cart" },
      {
        $group: {
          _id: { category: "$cart.category", restaurantId: "$restaurantId" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 3 },
    ];

    const affinities = await OrderSession.aggregate(affinityPipeline as any);
    
    // Fallback if no history: popular items globally
    if (affinities.length === 0) {
      const topItems = await MenuItem.find({ isAvailable: true }).sort({ popular: -1 }).limit(10).lean();
      return [{
        restaurantId: "system", // Or user's current restaurant if known
        type: "user",
        targetId: userId,
        recommendations: topItems.map(i => ({
          itemId: i._id.toString(),
          reason: "Trending",
          score: 50,
        })),
        sourceEvent: "generateForUser"
      }];
    }

    const categories = affinities.map((a: any) => a._id.category).filter(Boolean);
    const restaurants = affinities.map((a: any) => a._id.restaurantId);

    // 2. Recommend items matching affinities but prioritizing high margin / popular
    const recommendationPipeline = [
      {
        $match: {
          $or: [
            { category: { $in: categories } },
            { restaurantId: { $in: restaurants } },
          ],
          isAvailable: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          category: 1,
          score: {
            // Assign a score based on category match + popularity boost
            $add: [
              { $cond: [{ $in: ["$category", categories] }, 40, 0] },
              { $cond: [{ $eq: ["$popular", true] }, 30, 0] },
              { $cond: [{ $in: ["$restaurantId", restaurants] }, 30, 0] },
            ]
          }
        }
      },
      { $sort: { score: -1 } },
      { $limit: 10 },
    ];

    const recommendedItems = await MenuItem.aggregate(recommendationPipeline as any);

    return [{
      restaurantId: restaurants[0]?.toString() || "system",
      type: "user",
      targetId: userId,
      recommendations: recommendedItems.map(i => ({
        itemId: i._id.toString(),
        reason: i.score > 70 ? "Because you love this" : "Trending in your area",
        score: i.score,
      })),
      sourceEvent: "generateForUser"
    }];
  }
}
