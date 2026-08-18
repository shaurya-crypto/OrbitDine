import mongoose, { Schema, Document } from "mongoose";

export interface IAIInsightCache extends Document {
  cacheKey: string;          // e.g. "restaurant_insights_<restaurantId>"
  restaurantId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  insightType: string;       // "restaurant_summary" | "weekly_report" | "menu_suggestion" | "alert_summary"
  
  content: string;           // The AI-generated text
  
  // AI Metadata (required by policy)
  generatedAt: Date;
  expiresAt: Date;
  provider: string;          // "openrouter" | "local"
  modelName: string;          // "deepseek/deepseek-chat" | "local-heuristic"
  promptVersion: string;     // "v1.0"
  
  // Trigger context
  triggerReason: string;     // "revenue_change_5pct" | "new_top_seller" | "health_grade_change" | "end_of_day" | "manual_refresh" | "weekly_report"
  triggerData?: Record<string, unknown>;
  
  // Cost tracking
  tokensUsed?: number;
  latencyMs?: number;
  
  // Cache Architecture
  version: number;
  schemaVersion: string;
  calculationVersion: string;
}

const AIInsightCacheSchema = new Schema<IAIInsightCache>(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    insightType: { type: String, required: true },
    
    content: { type: String, required: true },
    
    generatedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: true },
    provider: { type: String, required: true },
    modelName: { type: String, required: true },
    promptVersion: { type: String, required: true },
    
    triggerReason: { type: String, required: true },
    triggerData: { type: Schema.Types.Mixed },
    
    tokensUsed: { type: Number },
    latencyMs: { type: Number },
    
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "1.0" },
    calculationVersion: { type: String, default: "4.2D" },
  },
  { timestamps: true }
);

// TTL index for auto-expiration
AIInsightCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.AIInsightCache || mongoose.model<IAIInsightCache>("AIInsightCache", AIInsightCacheSchema);
