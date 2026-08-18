import mongoose from "mongoose";
import AdminPlatformCache from "@/models/AdminPlatformCache";

export interface AdminPlatformDTO {
  totalRevenue: number;
  totalRestaurants: number;
  totalUsers: number;
  totalOrders: number;
  planDistribution: { name: string; count: number; mrr: number }[];
  growthData: { name: string; users: number; restaurants: number }[];
  sourceEvent: string;
}

export class AdminDashboardComposer {
  /**
   * Sole owner of writes to the AdminPlatformCache collection.
   * Performs atomic updates with Optimistic Concurrency Control.
   */
  static async composeAndWrite(update: AdminPlatformDTO): Promise<void> {
    let success = false;
    let attempts = 0;

    while (!success && attempts < 3) {
      attempts++;
      const currentDoc = await AdminPlatformCache.findOne({ cacheKey: "platform_kpis" }).lean();
      const currentVersion = currentDoc ? currentDoc.version : 0;

      const updateDoc = {
        $set: {
          totalRevenue: update.totalRevenue,
          totalRestaurants: update.totalRestaurants,
          totalUsers: update.totalUsers,
          totalOrders: update.totalOrders,
          planDistribution: update.planDistribution,
          growthData: update.growthData,
          generatedBy: "AdminDashboardComposer",
          calculationVersion: "4.2D",
          schemaVersion: "1.0",
          lastUpdated: new Date(),
        },
        $inc: { version: 1 }
      };

      const filter = currentVersion === 0 
        ? { cacheKey: "platform_kpis" } 
        : { cacheKey: "platform_kpis", version: currentVersion };

      const result = await AdminPlatformCache.findOneAndUpdate(
        filter,
        updateDoc,
        { upsert: currentVersion === 0, returnDocument: "after", setDefaultsOnInsert: true }
      );

      if (result) {
        success = true;
      }
    }

    if (!success) {
      console.error(`[AdminDashboardComposer] Failed to update AdminPlatformCache after 3 OCC conflict retries.`);
    }
  }
}
