import mongoose from "mongoose";
import ForecastMetric from "@/models/ForecastMetric";

export interface ForecastDTO {
  restaurantId: string;
  targetDate: string;
  predictedOrders: number;
  predictedRevenue: number;
  confidence: number;
  actualOrders?: number;
  actualRevenue?: number;
  sourceEvent: string;
}

export class ForecastComposer {
  /**
   * Sole owner of writes to the ForecastMetric collection.
   * Performs atomic updates and increments cache versions.
   */
  static async composeAndWrite(restaurantId: string, updates: ForecastDTO[]): Promise<void> {
    if (!updates || updates.length === 0) return;
    
    const restObjId = new mongoose.Types.ObjectId(restaurantId);

    // Write all forecast updates (usually one for today's actuals, one for tomorrow's prediction)
    for (const update of updates) {
      const { targetDate, predictedOrders, predictedRevenue, confidence, actualOrders, actualRevenue, sourceEvent } = update;
      
      const updateDoc: any = {
        $set: {
          generatedBy: "ForecastComposer",
          calculationVersion: "4.2D",
          schemaVersion: "1.0",
        }
      };

      // Only update what's provided
      if (predictedOrders !== undefined) updateDoc.$set.predictedOrders = predictedOrders;
      if (predictedRevenue !== undefined) updateDoc.$set.predictedRevenue = predictedRevenue;
      if (confidence !== undefined) updateDoc.$set.confidence = confidence;
      
      if (actualOrders !== undefined) updateDoc.$set.actualOrders = actualOrders;
      if (actualRevenue !== undefined) updateDoc.$set.actualRevenue = actualRevenue;

      await ForecastMetric.findOneAndUpdate(
        { restaurantId: restObjId, date: targetDate },
        updateDoc,
        { upsert: true, setDefaultsOnInsert: true }
      );
    }
  }
}
