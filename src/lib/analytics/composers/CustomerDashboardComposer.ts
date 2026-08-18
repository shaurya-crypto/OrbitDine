import CustomerDashboardCache from "@/models/CustomerDashboardCache";
import mongoose from "mongoose";

export interface CustomerDashboardUpdate {
  userId: string;
  sourceEvents: string[];
  totalSpent?: number;
  totalOrders?: number;
  averageOrderValue?: number;
  lifetimeValue?: number;
  preferredRestaurant?: {
    id: mongoose.Types.ObjectId;
    name: string;
    image: string;
    visits: number;
  };
  favoriteItem?: {
    name: string;
    count: number;
  };
  monthlySpendingChart?: { month: string; amount: number }[];
  favoriteHoursChart?: { hour: string; orders: number }[];
  customerSegment?: string;
  churnRisk?: number;
  recentOrders?: any[];
  recentReviews?: any[];
}

export class CustomerDashboardComposer {
  /**
   * Merges partial updates from one or more analytical engines into a single atomic write.
   * This is the ONLY component allowed to write to CustomerDashboardCache.
   */
  static async composeAndWrite(userId: string, partialUpdates: CustomerDashboardUpdate[]): Promise<void> {
    if (partialUpdates.length === 0) return;

    // Merge all partial updates into a single update object
    const mergedUpdate: Partial<CustomerDashboardUpdate> = {};
    const allSourceEvents = new Set<string>();

    for (const update of partialUpdates) {
      if (update.totalSpent !== undefined) mergedUpdate.totalSpent = update.totalSpent;
      if (update.totalOrders !== undefined) mergedUpdate.totalOrders = update.totalOrders;
      if (update.averageOrderValue !== undefined) mergedUpdate.averageOrderValue = update.averageOrderValue;
      if (update.lifetimeValue !== undefined) mergedUpdate.lifetimeValue = update.lifetimeValue;
      if (update.preferredRestaurant !== undefined) mergedUpdate.preferredRestaurant = update.preferredRestaurant;
      if (update.favoriteItem !== undefined) mergedUpdate.favoriteItem = update.favoriteItem;
      if (update.monthlySpendingChart !== undefined) mergedUpdate.monthlySpendingChart = update.monthlySpendingChart;
      if (update.favoriteHoursChart !== undefined) mergedUpdate.favoriteHoursChart = update.favoriteHoursChart;
      if (update.customerSegment !== undefined) mergedUpdate.customerSegment = update.customerSegment;
      if (update.churnRisk !== undefined) mergedUpdate.churnRisk = update.churnRisk;
      if (update.recentOrders !== undefined) mergedUpdate.recentOrders = update.recentOrders;
      if (update.recentReviews !== undefined) mergedUpdate.recentReviews = update.recentReviews;

      update.sourceEvents.forEach(e => allSourceEvents.add(e));
    }

    const userObjId = new mongoose.Types.ObjectId(userId);
    let success = false;
    let attempts = 0;

    while (!success && attempts < 3) {
      attempts++;
      const currentDoc = await CustomerDashboardCache.findOne({ userId: userObjId }).lean();
      const currentVersion = currentDoc ? currentDoc.version : 0;

      const updateDoc = {
        $set: {
          ...mergedUpdate,
          lastUpdated: new Date(),
          generatedAt: new Date(),
          generatedBy: "CustomerDashboardComposer",
          calculationVersion: "4.2D",
        },
        $inc: { version: 1 },
        $addToSet: { sourceEvents: { $each: Array.from(allSourceEvents) } },
      };

      const filter = currentVersion === 0 
        ? { userId: userObjId } 
        : { userId: userObjId, version: currentVersion };

      const result = await CustomerDashboardCache.findOneAndUpdate(
        filter,
        updateDoc,
        { upsert: currentVersion === 0, returnDocument: "after", setDefaultsOnInsert: true }
      );

      if (result) {
        success = true;
      }
    }

    if (!success) {
      console.error(`[CustomerDashboardComposer] Failed to update CustomerDashboardCache for ${userId} after 3 OCC conflict retries.`);
    }
  }
}
