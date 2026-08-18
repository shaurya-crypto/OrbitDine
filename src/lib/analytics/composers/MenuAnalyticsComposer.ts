import MenuAnalyticsCache from "@/models/MenuAnalyticsCache";
import mongoose from "mongoose";

export interface MenuAnalyticsUpdate {
  restaurantId: string;
  sourceEvents: string[];
  topSellingItems?: any[];
  worstSellingItems?: any[];
  categoryPerformance?: any[];
  itemPerformance?: any[];
  profitMetrics?: any;
  marginMetrics?: any;
  ratingMetrics?: any;
  trendMetrics?: any;
  trending?: any[];
  hiddenGems?: any[];
}

export class MenuAnalyticsComposer {
  static async composeAndWrite(restaurantId: string, updates: MenuAnalyticsUpdate[]): Promise<void> {
    if (updates.length === 0) return;

    const mergedUpdate: Partial<MenuAnalyticsUpdate> = {};
    const allSourceEvents = new Set<string>();

    for (const update of updates) {
      if (update.topSellingItems !== undefined) mergedUpdate.topSellingItems = update.topSellingItems;
      if (update.worstSellingItems !== undefined) mergedUpdate.worstSellingItems = update.worstSellingItems;
      if (update.categoryPerformance !== undefined) mergedUpdate.categoryPerformance = update.categoryPerformance;
      if (update.itemPerformance !== undefined) mergedUpdate.itemPerformance = update.itemPerformance;
      if (update.profitMetrics !== undefined) mergedUpdate.profitMetrics = update.profitMetrics;
      if (update.marginMetrics !== undefined) mergedUpdate.marginMetrics = update.marginMetrics;
      if (update.ratingMetrics !== undefined) mergedUpdate.ratingMetrics = update.ratingMetrics;
      if (update.trendMetrics !== undefined) mergedUpdate.trendMetrics = update.trendMetrics;
      if (update.trending !== undefined) mergedUpdate.trending = update.trending;
      if (update.hiddenGems !== undefined) mergedUpdate.hiddenGems = update.hiddenGems;
      
      update.sourceEvents.forEach(e => allSourceEvents.add(e));
    }

    await MenuAnalyticsCache.findOneAndUpdate(
      { restaurantId: new mongoose.Types.ObjectId(restaurantId) },
      {
        $set: {
          ...mergedUpdate,
          lastUpdated: new Date(),
        },
        $addToSet: { sourceEvents: { $each: Array.from(allSourceEvents) } },
        $inc: { version: 1 }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}
