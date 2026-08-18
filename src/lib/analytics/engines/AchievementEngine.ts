import mongoose from "mongoose";
import OrderSession from "@/models/OrderSession";
import User from "@/models/User";

const ACHIEVEMENT_RULES = [
  { id: "first_order", label: "First Order 🎉", check: (s: any) => s.totalOrders >= 1 },
  { id: "ten_orders", label: "10 Orders 🔥", check: (s: any) => s.totalOrders >= 10 },
  { id: "fifty_orders", label: "50 Orders 💎", check: (s: any) => s.totalOrders >= 50 },
  { id: "food_explorer", label: "Food Explorer 🌍", check: (s: any) => s.uniqueRestaurants >= 5 },
];

export class AchievementEngine {
  /**
   * Checks unlocking of achievements using MongoDB aggregations.
   */
  static async checkAchievements(userId: string): Promise<void> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    const pipeline = [
      { $match: { userId: userObjId, status: "completed" } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          uniqueRestaurantsSet: { $addToSet: "$restaurantId" },
        },
      },
      {
        $project: {
          totalOrders: 1,
          uniqueRestaurants: { $size: "$uniqueRestaurantsSet" },
        },
      },
    ];

    const results = await OrderSession.aggregate(pipeline);
    if (results.length === 0) return;

    const stats = results[0];

    const unlockedAchievements = ACHIEVEMENT_RULES
      .filter(rule => rule.check(stats))
      .map(rule => rule.id);

    await User.findByIdAndUpdate(userObjId, {
      $set: {
        achievements: unlockedAchievements,
      },
    });
  }
}
