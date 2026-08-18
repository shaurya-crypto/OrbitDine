import RestaurantDashboardCache from "@/models/RestaurantDashboardCache";
import mongoose from "mongoose";

export interface RestaurantDashboardUpdate {
  restaurantId: string;
  sourceEvents: string[];
  
  revenueToday?: number;
  totalOrdersToday?: number;
  revenueWeek?: number;
  totalOrdersWeek?: number;
  revenueMonth?: number;
  totalOrdersMonth?: number;
  revenueYear?: number;
  totalOrdersYear?: number;
  revenueAll?: number;
  totalOrdersAll?: number;
  activeTables?: number;
  pendingOrders?: number;
  averageRating?: string;
  peakHour?: string;
  recentReviews?: any[];
  hourlyData?: { hour: string; revenue: number }[];
  staffActivity?: { online: number };
  last7DaysData?: { date: string; revenue: number }[];
  customers?: { 
    totalCustomers: number; 
    newCustomers: number; 
    returningCustomers: number;
    avgLtv?: number;
    repeatVisitRate?: number;
    avgChurnRisk?: number;
    churnRiskSegment?: any[];
    dietaryTags?: any[];
    topCustomersLtv?: any[];
    segmentDistribution?: any;
    cohorts?: any[];
    churnRiskBuckets?: any;
    dietaryBuckets?: any;
    topCustomers?: any[];
  };
  tables?: { 
    totalSessions: number; 
    avgSessionDurationMins: number; 
    tableUtilization?: any[]; 
  };
  discovery?: any;
  orderStatusBreakdown?: { received: number; preparing: number; ready: number; served: number; cancelled: number };
  feedback?: { 
    ratingTrend: { date: string; rating: string }[];
    distribution: any;
    positiveReviews: number;
    negativeReviews: number;
    totalReviews: number;
  };
}

export class RestaurantDashboardComposer {
  /**
   * Merges partial updates from one or more analytical engines into a single atomic write.
   * This is the ONLY component allowed to write to RestaurantDashboardCache.
   */
  static async composeAndWrite(restaurantId: string, partialUpdates: RestaurantDashboardUpdate[]): Promise<void> {
    if (partialUpdates.length === 0) return;

    // Merge all partial updates into a single update object
    const mergedUpdate: Partial<RestaurantDashboardUpdate> = {};
    const allSourceEvents = new Set<string>();

    for (const update of partialUpdates) {
      if (update.revenueToday !== undefined) mergedUpdate.revenueToday = update.revenueToday;
      if (update.totalOrdersToday !== undefined) mergedUpdate.totalOrdersToday = update.totalOrdersToday;
      if (update.revenueWeek !== undefined) mergedUpdate.revenueWeek = update.revenueWeek;
      if (update.totalOrdersWeek !== undefined) mergedUpdate.totalOrdersWeek = update.totalOrdersWeek;
      if (update.revenueMonth !== undefined) mergedUpdate.revenueMonth = update.revenueMonth;
      if (update.totalOrdersMonth !== undefined) mergedUpdate.totalOrdersMonth = update.totalOrdersMonth;
      if (update.revenueYear !== undefined) mergedUpdate.revenueYear = update.revenueYear;
      if (update.totalOrdersYear !== undefined) mergedUpdate.totalOrdersYear = update.totalOrdersYear;
      if (update.revenueAll !== undefined) mergedUpdate.revenueAll = update.revenueAll;
      if (update.totalOrdersAll !== undefined) mergedUpdate.totalOrdersAll = update.totalOrdersAll;
      if (update.activeTables !== undefined) mergedUpdate.activeTables = update.activeTables;
      if (update.pendingOrders !== undefined) mergedUpdate.pendingOrders = update.pendingOrders;
      if (update.averageRating !== undefined) mergedUpdate.averageRating = update.averageRating;
      // if (update.peakHour !== undefined) mergedUpdate.peakHour = update.peakHour;
      if (update.recentReviews !== undefined) mergedUpdate.recentReviews = update.recentReviews;
      if (update.hourlyData !== undefined) mergedUpdate.hourlyData = update.hourlyData;
      if (update.staffActivity !== undefined) mergedUpdate.staffActivity = update.staffActivity;
      if (update.last7DaysData !== undefined) mergedUpdate.last7DaysData = update.last7DaysData;
      if (update.customers !== undefined) mergedUpdate.customers = update.customers;
      if (update.tables !== undefined) mergedUpdate.tables = update.tables;
      if (update.discovery !== undefined) mergedUpdate.discovery = update.discovery;
      if (update.orderStatusBreakdown !== undefined) mergedUpdate.orderStatusBreakdown = update.orderStatusBreakdown;
      if (update.feedback !== undefined) mergedUpdate.feedback = update.feedback;

      update.sourceEvents.forEach(e => allSourceEvents.add(e));
    }

    const restObjId = new mongoose.Types.ObjectId(restaurantId);
    let success = false;
    let attempts = 0;

    while (!success && attempts < 3) {
      attempts++;
      const currentDoc = await RestaurantDashboardCache.findOne({ restaurantId: restObjId }).lean();
      const currentVersion = currentDoc ? currentDoc.version : 0;

      const updateDoc = {
        $set: {
          ...mergedUpdate,
          lastUpdated: new Date(),
          generatedAt: new Date(),
          generatedBy: "RestaurantDashboardComposer",
          calculationVersion: "4.2D",
        },
        $inc: { version: 1 },
        $addToSet: { sourceEvents: { $each: Array.from(allSourceEvents) } },
      };

      const filter = currentVersion === 0 
        ? { restaurantId: restObjId } 
        : { restaurantId: restObjId, version: currentVersion };

      const result = await RestaurantDashboardCache.findOneAndUpdate(
        filter,
        updateDoc,
        { upsert: currentVersion === 0, returnDocument: "after", setDefaultsOnInsert: true }
      );

      if (result) {
        success = true;
      }
    }

    if (!success) {
      console.error(`[RestaurantDashboardComposer] Failed to update RestaurantDashboardCache for ${restaurantId} after 3 OCC conflict retries.`);
    }
  }
}
