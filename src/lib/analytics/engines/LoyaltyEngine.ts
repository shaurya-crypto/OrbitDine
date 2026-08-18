import mongoose from "mongoose";
import Order from "@/models/Order";
import Review from "@/models/Review";
import User from "@/models/User";

export class LoyaltyEngine {
  /**
   * Calculates real loyalty points and tier using aggregations.
   * Inputs: Spend (Orders), Reviews
   */
  static async calculateLoyalty(userId: string): Promise<void> {
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Aggregate total spend from Orders
    const spendPipeline = [
      {
        $lookup: {
          from: "ordersessions",
          localField: "sessionId",
          foreignField: "_id",
          as: "session",
        },
      },
      { $unwind: "$session" },
      { $match: { "session.userId": userObjId, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: "$grandTotal" },
          totalOrders: { $sum: 1 },
        },
      },
    ];

    // Aggregate reviews count
    const reviewPipeline = [
      { $match: { userId: userObjId } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
        },
      },
    ];

    const [spendResults, reviewResults] = await Promise.all([
      Order.aggregate(spendPipeline),
      Review.aggregate(reviewPipeline),
    ]);

    const spendData = spendResults[0] || { totalSpent: 0, totalOrders: 0 };
    const reviewData = reviewResults[0] || { count: 0 };

    // Points calculation logic (e.g. 1 point per $10 spent, 50 points per review)
    const pointsFromSpend = Math.floor(spendData.totalSpent / 10);
    const pointsFromReviews = reviewData.count * 50;
    const totalPoints = pointsFromSpend + pointsFromReviews;

    // Tier calculation
    let tier = "bronze";
    if (totalPoints >= 5000) tier = "platinum";
    else if (totalPoints >= 2000) tier = "gold";
    else if (totalPoints >= 500) tier = "silver";

    await User.findByIdAndUpdate(userObjId, {
      $set: {
        loyaltyPoints: totalPoints,
        rewardTier: tier,
      },
    });
  }

  static async processOrder(userId: string, orderId: string) {
    await this.calculateLoyalty(userId);
  }

  static async processReview(userId: string) {
    await this.calculateLoyalty(userId);
  }
}
