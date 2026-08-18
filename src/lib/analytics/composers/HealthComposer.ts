import mongoose from "mongoose";
import AnalyticsHealth from "@/models/AnalyticsHealth";

export interface HealthScoreDTO {
  restaurantId: string;
  overallGrade: string;
  kitchenScore: number;
  serviceScore: number;
  customerScore: number;
  financialScore: number;
  growthScore: number;
  operationalScore: number;
  warnings: string[];
  recommendations: string[];
  sourceEvent: string;
  avgPrepTimeMins?: number;
  avgServeTimeMins?: number;
  totalOrdersProcessed?: number;
}

export class HealthComposer {
  /**
   * Sole owner of writes to the AnalyticsHealth collection.
   * Performs atomic updates with Optimistic Concurrency Control.
   */
  static async composeAndWrite(restaurantId: string, update: HealthScoreDTO): Promise<void> {
    const restObjId = new mongoose.Types.ObjectId(restaurantId);
    let success = false;
    let attempts = 0;

    while (!success && attempts < 3) {
      attempts++;
      const currentDoc = await AnalyticsHealth.findOne({ restaurantId: restObjId }).lean();
      const currentVersion = currentDoc ? currentDoc.version : 0;

      const updateDoc = {
        $set: {
          overallGrade: update.overallGrade,
          kitchenScore: update.kitchenScore,
          serviceScore: update.serviceScore,
          customerScore: update.customerScore,
          financialScore: update.financialScore,
          growthScore: update.growthScore,
          operationalScore: update.operationalScore,
          warnings: update.warnings,
          recommendations: update.recommendations,
          avgPrepTimeMins: update.avgPrepTimeMins,
          avgServeTimeMins: update.avgServeTimeMins,
          totalOrdersProcessed: update.totalOrdersProcessed,
          generatedBy: "HealthComposer",
          calculationVersion: "4.2D",
          schemaVersion: "4.2D",
          lastUpdated: new Date(),
        },
        $inc: { version: 1 }
      };

      const filter = currentVersion === 0 
        ? { restaurantId: restObjId } 
        : { restaurantId: restObjId, version: currentVersion };

      const result = await AnalyticsHealth.findOneAndUpdate(
        filter,
        updateDoc,
        { upsert: currentVersion === 0, returnDocument: "after" }
      );

      if (result) {
        success = true;
      }
    }

    if (!success) {
      console.error(`[HealthComposer] Failed to update HealthCache for ${restaurantId} after 3 OCC conflict retries.`);
    }
  }
}
