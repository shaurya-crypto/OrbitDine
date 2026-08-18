import mongoose from "mongoose";
import RecommendationCache from "@/models/RecommendationCache";

export interface RecommendationDTO {
  restaurantId: string;
  type: string;
  targetId: string;
  recommendations: Array<{
    itemId?: string;
    action?: string;
    reason: string;
    score: number;
    metadata?: any;
  }>;
  sourceEvent: string;
}

export class RecommendationComposer {
  /**
   * Sole owner of writes to the RecommendationCache collection.
   * Performs atomic updates with Optimistic Concurrency Control.
   */
  static async composeAndWrite(restaurantId: string, dtos: RecommendationDTO[]): Promise<void> {
    if (!dtos || dtos.length === 0) return;

    for (const dto of dtos) {
      const restObjId = new mongoose.Types.ObjectId(restaurantId);
      let targetObjId: mongoose.Types.ObjectId | undefined;
      
      if (mongoose.Types.ObjectId.isValid(dto.targetId)) {
         targetObjId = new mongoose.Types.ObjectId(dto.targetId);
      }

      let success = false;
      let attempts = 0;

      while (!success && attempts < 3) {
        attempts++;
        const filterQuery: any = { restaurantId: restObjId, type: dto.type };
        if (targetObjId) filterQuery.targetId = targetObjId;
        else filterQuery.targetId = dto.targetId;

        const currentDoc = await RecommendationCache.findOne(filterQuery).lean();
        const currentVersion = currentDoc ? currentDoc.version : 0;

        const updateDoc = {
          $set: {
            recommendations: dto.recommendations,
            generatedBy: "RecommendationComposer",
            calculationVersion: "4.2D",
            schemaVersion: "1.0",
            lastUpdated: new Date(),
            expiresAt: new Date(Date.now() + 24 * 3600 * 1000) // 24h default
          },
          $inc: { version: 1 }
        };

        const updateFilter = currentVersion === 0 
          ? filterQuery 
          : { ...filterQuery, version: currentVersion };

        const result = await RecommendationCache.findOneAndUpdate(
          updateFilter,
          updateDoc,
          { upsert: currentVersion === 0, returnDocument: "after", setDefaultsOnInsert: true }
        );

        if (result) {
          success = true;
        }
      }

      if (!success) {
        console.error(`[RecommendationComposer] Failed to update RecommendationCache for ${dto.type}:${dto.targetId} after 3 OCC conflict retries.`);
      }
    }
  }
}
